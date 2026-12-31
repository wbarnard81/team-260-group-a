<script setup>
import { onMounted, ref } from "vue";
import { deleteProduct, getProducts } from "../api";
import { loggedIn } from "../session";

const products = ref([]);
const loading = ref(true);
const message = ref("");
const error = ref("");

async function load() {
  try {
    products.value = await getProducts();
  } catch (problem) {
    error.value = problem.message;
  } finally {
    loading.value = false;
  }
}

async function remove(product) {
  if (!window.confirm(`Delete "${product.title}"?`)) return;
  message.value = "";
  error.value = "";
  try {
    message.value = (await deleteProduct(product.id)).message;
  } catch (problem) {
    error.value = problem.message;
  }
  await load();
}

onMounted(load);
</script>

<template>
  <div class="container">
    <h1 class="text-center my-5">Our Products</h1>
    <div v-if="message" class="alert alert-success" role="status">{{ message }}</div>
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>

    <p v-if="loggedIn">
      <router-link to="/product/add" class="btn btn-dark">Add Product</router-link>
    </p>
    <p v-else><router-link to="/login">Log in</router-link> to add or change products.</p>

    <p v-if="!loading && !error && !products.length" class="text-center">There are no products yet.</p>

    <div class="row row-cols-1 row-cols-sm-2 row-cols-lg-4 g-4">
      <div v-for="product in products" :key="product.id" class="col">
        <div class="card h-100">
          <img v-if="product.imageUrl" :src="product.imageUrl" class="card-img-top" :alt="product.title" />
          <div class="card-body">
            <h2 class="card-title h5 text-break">{{ product.title }}</h2>
            <p class="card-text text-break">{{ product.description }}</p>
            <p class="card-text fw-bold">R {{ product.price.toFixed(2) }}</p>
          </div>
          <div v-if="loggedIn" class="card-footer">
            <router-link class="btn btn-secondary btn-sm me-3" :to="`/product/${product.id}`">Edit</router-link>
            <button class="btn btn-danger btn-sm" type="button" @click="remove(product)">Delete</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
