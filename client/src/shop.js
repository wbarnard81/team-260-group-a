import { ref } from "vue";
import { getShop } from "./api";

// Empty until the API has answered, so a wrong name never flashes by.
export const shopName = ref("");

export async function loadShop() {
  try {
    shopName.value = (await getShop()).name;
    document.title = shopName.value;
  } catch {
    // The pages show their own message when the API can't be reached.
  }
}
