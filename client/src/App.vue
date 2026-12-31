<script setup>
import { useRouter } from "vue-router";
import { loggedIn, logOut } from "./session";
import { shopName } from "./shop";

const router = useRouter();

function leave() {
  logOut();
  router.push("/");
}
</script>

<template>
  <div class="d-flex flex-column min-vh-100">
    <nav class="navbar navbar-expand bg-light flex-wrap px-3">
      <router-link class="navbar-brand d-flex align-items-center gap-2 text-wrap text-break" to="/">
        <img class="logo" src="./assets/logo.png" alt="Home" />
        {{ shopName }}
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

    <footer class="bg-dark text-white text-center py-3">{{ shopName }}</footer>
  </div>
</template>

<style scoped>
/* Only the cart: the rest of the picture is an old name. */
.logo {
  flex: none;
  width: 46px;
  height: 51px;
  object-fit: cover;
  object-position: left;
}
</style>
