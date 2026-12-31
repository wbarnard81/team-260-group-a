import { createRouter, createWebHistory } from "vue-router";
import { loggedIn } from "../session";
import Home from "../views/Home.vue";
import About from "../views/About.vue";
import Register from "../views/Register.vue";
import Login from "../views/Login.vue";
import Products from "../views/Products.vue";
import EditProduct from "../views/EditProduct.vue";
import NotFound from "../views/NotFound.vue";

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: "/", name: "Home", component: Home },
    { path: "/about", name: "About", component: About },
    { path: "/register", name: "Register", component: Register },
    { path: "/login", name: "Login", component: Login },
    { path: "/products", name: "Products", component: Products },
    { path: "/product/add", name: "Add Product", component: EditProduct, meta: { login: true } },
    {
      path: "/product/:id(\\d+)",
      name: "Edit Product",
      component: EditProduct,
      props: true,
      meta: { login: true }
    },
    { path: "/:path(.*)*", name: "Not Found", component: NotFound }
  ]
});

// This only saves a visitor from filling in a form for nothing; the API is
// what refuses changes without a login.
router.beforeEach((to) => {
  if (to.meta.login && !loggedIn.value) return { name: "Login", query: { next: to.fullPath } };
});

export default router;
