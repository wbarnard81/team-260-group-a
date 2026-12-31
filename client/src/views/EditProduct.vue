<script setup>
// The form for a new product (no id) and for changing an existing one.
import { onMounted, reactive, ref } from "vue";
import { addProduct, getProduct, updateProduct } from "../api";

const props = defineProps({ id: { type: String, default: "" } });

const empty = { title: "", description: "", price: "", imageUrl: "" };
const product = reactive({ ...empty });
const message = ref("");
const error = ref("");
const busy = ref(false);
const ready = ref(!props.id);

onMounted(async () => {
  if (!props.id) return;
  try {
    const { title, description, price, imageUrl } = await getProduct(props.id);
    Object.assign(product, { title, description, price, imageUrl: imageUrl || "" });
    ready.value = true;
  } catch (problem) {
    error.value = problem.message;
  }
});

async function submit() {
  busy.value = true;
  message.value = "";
  error.value = "";
  try {
    if (props.id) {
      message.value = (await updateProduct(props.id, product)).message;
    } else {
      await addProduct(product);
      Object.assign(product, empty);
      message.value = "Product has been added.";
    }
  } catch (problem) {
    error.value = problem.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="container pt-4 narrow">
    <h1 class="text-center">{{ id ? "Edit the Product" : "Add a Product" }}</h1>
    <div v-if="message" class="alert alert-success" role="status">{{ message }}</div>
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <form v-if="ready" @submit.prevent="submit">
      <div class="mb-3">
        <label class="form-label" for="title">Title</label>
        <input id="title" v-model="product.title" class="form-control" minlength="6" maxlength="255" required />
      </div>
      <div class="mb-3">
        <label class="form-label" for="description">Description</label>
        <input id="description" v-model="product.description" class="form-control" minlength="6" maxlength="255" required />
      </div>
      <div class="mb-3">
        <label class="form-label" for="price">Price (R)</label>
        <input id="price" v-model="product.price" type="number" min="0.01" step="0.01" class="form-control" required />
      </div>
      <div class="mb-3">
        <label class="form-label" for="imageUrl">Image URL (optional)</label>
        <input id="imageUrl" v-model="product.imageUrl" type="url" maxlength="1024" class="form-control" />
      </div>
      <button class="btn btn-primary" :disabled="busy">Save</button>
      <router-link class="btn btn-link" to="/products">Back to products</router-link>
    </form>
    <router-link v-else-if="error" to="/products">Back to products</router-link>
  </div>
</template>

<style scoped>
.narrow {
  max-width: 40rem;
}
</style>
