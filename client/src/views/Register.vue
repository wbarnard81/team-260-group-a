<script setup>
import { reactive, ref } from "vue";
import { useRouter } from "vue-router";
import { register } from "../api";

const router = useRouter();
const user = reactive({ name: "", email: "", password: "" });
const error = ref("");
const busy = ref(false);

async function submit() {
  busy.value = true;
  error.value = "";
  try {
    await register(user);
    router.push({ name: "Login", query: { registered: "1" } });
  } catch (problem) {
    error.value = problem.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="container pt-4 narrow">
    <h1>Register an Account</h1>
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <form @submit.prevent="submit">
      <div class="mb-3">
        <label class="form-label" for="name">Name</label>
        <input id="name" v-model="user.name" class="form-control" autocomplete="name" required />
      </div>
      <div class="mb-3">
        <label class="form-label" for="email">Email address</label>
        <input id="email" v-model="user.email" type="email" class="form-control" autocomplete="email" required />
        <div class="form-text">We'll never share your email with anyone else.</div>
      </div>
      <div class="mb-3">
        <label class="form-label" for="password">Password</label>
        <input id="password" v-model="user.password" type="password" class="form-control" autocomplete="new-password" minlength="6" required />
      </div>
      <button class="btn btn-primary" :disabled="busy">Register</button>
    </form>
  </div>
</template>

<style scoped>
.narrow {
  max-width: 40rem;
}
</style>
