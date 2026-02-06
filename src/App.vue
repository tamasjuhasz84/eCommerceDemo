<script setup>
import { onMounted } from "vue";
import "./styles/app.scss";
import { useCartStore } from "./features/cart/store/useCartStore";

const cartStore = useCartStore();

onMounted(() => {
  cartStore.init();
});
</script>

<template>
  <v-app>
    <v-app-bar flat>
      <v-container class="d-flex align-center ga-3">
        <v-btn to="/products" variant="text">Products</v-btn>
        <v-badge
          :content="cartStore.count"
          :model-value="cartStore.count > 0"
          color="primary"
          location="end"
        >
          <v-btn to="/cart" variant="text">Cart</v-btn>
        </v-badge>
        <v-btn to="/checkout" variant="text">Checkout</v-btn>
      </v-container>
    </v-app-bar>

    <v-main>
      <RouterView />
    </v-main>
  </v-app>
</template>
