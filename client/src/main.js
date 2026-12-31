import { createApp } from "vue";
import "bootstrap/dist/css/bootstrap.min.css";
import App from "./App.vue";
import router from "./router";
import { loadShop } from "./shop";

loadShop();
createApp(App).use(router).mount("#app");
