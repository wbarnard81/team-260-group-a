import { computed, ref } from "vue";

const KEY = "shop-token";

export const token = ref(localStorage.getItem(KEY));
export const loggedIn = computed(() => Boolean(token.value));

export function logIn(newToken) {
  localStorage.setItem(KEY, newToken);
  token.value = newToken;
}

export function logOut() {
  localStorage.removeItem(KEY);
  token.value = null;
}
