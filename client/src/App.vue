<script setup>
import { useRouter } from "vue-router";
import { loggedIn, logOut } from "./session";

const router = useRouter();

function leave() {
  logOut();
  router.push("/");
}
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <nav class="navbar navbar-expand bg-light flex-wrap px-3">
      <router-link class="navbar-brand" to="/">
        <img class="logo" src="./assets/logo.png" alt="Online Shop" />
      </router-link>
      <ul class="navbar-nav flex-wrap ms-auto fw-bold">
        <li class="nav-item"><router-link class="nav-link" to="/">Home</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/about">About</router-link></li>
        <li class="nav-item"><router-link class="nav-link" to="/products">Products</router-link></li>
        <template v-if="loggedIn">
          <li class="nav-item">
            <button class="nav-link fw-bold" type="button" @click="leave">Log out</button>
          </li>
        </template>
        <template v-else>
          <li class="nav-item"><router-link class="nav-link" to="/register">Register</router-link></li>
          <li class="nav-item"><router-link class="nav-link" to="/login">Login</router-link></li>
        </template>
      </ul>
    </nav>

    <main class="flex-grow-1 pb-5">
      <!-- The key gives "add" and each "edit" page a fresh form. -->
      <router-view :key="$route.path" />
    </main>

    <footer class="bg-dark text-white text-center py-3">Online Shop. 2020</footer>
  </div>
</template>

<style scoped>
.logo {
  width: 200px;
  max-width: 50vw;
}
</style>
