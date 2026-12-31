import router from "./router";
import { logOut, token } from "./session";

// Calls the API on the same address as this page. Throws an Error with a
// message that can be shown to the visitor.
async function call(method, path, body) {
  const headers = {};
  if (body) headers["content-type"] = "application/json";
  if (token.value) headers["auth-token"] = token.value;

  let res;
  try {
    res = await fetch(`/api${path}`, { method, headers, body: body && JSON.stringify(body) });
  } catch {
    throw new Error("The shop can't be reached. Please try again.");
  }

  const text = await res.text();
  let data = text;
  try {
    data = JSON.parse(text);
  } catch {
    // The login token is plain text.
  }
  if (res.ok) return data;

  // The login ran out: ask for it again, then come back to this page.
  if (res.status === 401) {
    logOut();
    router.push({ name: "Login", query: { next: router.currentRoute.value.fullPath } });
  }
  const problems = data?.errors?.map((error) => error.msg).join(" ");
  throw new Error(problems || data?.message || "Something went wrong. Please try again.");
}

export const register = (user) => call("POST", "/users/register", user);
export const login = (user) => call("POST", "/users/login", user);

export const getShop = () => call("GET", "/shop");

export const getProducts = () => call("GET", "/products");
export const getProduct = (id) => call("GET", `/products/${id}`);
export const addProduct = (product) => call("POST", "/products", product);
export const updateProduct = (id, product) => call("PUT", `/products/${id}`, product);
export const deleteProduct = (id) => call("DELETE", `/products/${id}`);
