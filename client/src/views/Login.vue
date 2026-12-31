<script setup>
import { reactive, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { login } from "../api";
import { logIn } from "../session";

const route = useRoute();
const router = useRouter();
const user = reactive({ email: "", password: "" });
const error = ref("");
const busy = ref(false);

async function submit() {
  busy.value = true;
  error.value = "";
  try {
    logIn(await login(user));
    // Back to the page that asked for the login, only within this shop.
    const next = String(route.query.next || "");
    router.push(/^\/(?!\/)/.test(next) ? next : "/products");
  } catch (problem) {
    error.value = problem.message;
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <div class="container pt-4 narrow">
    <h1>Login into your Account</h1>
    <div v-if="route.query.registered" class="alert alert-success" role="status">
      You have been registered. You can log in now.
    </div>
    <div v-else-if="route.query.next && !error" class="alert alert-info" role="status">
      Please log in first.
    </div>
    <div v-if="error" class="alert alert-danger" role="alert">{{ error }}</div>
    <form @submit.prevent="submit">
      <div class="mb-3">
        <label class="form-label" for="email">Email</label>
        <input id="email" v-model="user.email" type="email" class="form-control" autocomplete="email" required />
      </div>
      <div class="mb-3">
        <label class="form-label" for="password">Password</label>
        <input id="password" v-model="user.password" type="password" class="form-control" autocomplete="current-password" required />
      </div>
      <button class="btn btn-primary" :disabled="busy">Log in</button>
    </form>
  </div>
</template>

<style scoped>
.narrow {
  max-width: 40rem;
}
</style>
