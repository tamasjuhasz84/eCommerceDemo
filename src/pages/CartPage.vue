<script setup>
import { computed, onMounted, ref } from "vue";
import { useCartStore } from "../features/cart/store/useCartStore";

const cartStore = useCartStore();
const couponInput = ref("");

const formatPrice = (value) =>
  new Intl.NumberFormat("hu-HU").format(Number(value) || 0);

const buildVariantText = (item) => {
  const parts = [];
  if (item.color) parts.push(`Color: ${item.color}`);
  if (item.size) parts.push(`Size: ${item.size}`);
  return parts.join(", ");
};

const subtotalLabel = computed(() => `${formatPrice(cartStore.subtotal)} Ft`);
const discountLabel = computed(
  () => `${formatPrice(cartStore.discountAmount)} Ft`,
);
const totalLabel = computed(() => `${formatPrice(cartStore.total)} Ft`);

onMounted(() => {
  cartStore.init();
});
</script>

<template>
  <v-container>
    <v-alert v-if="!cartStore.hasItems" type="info" variant="tonal">
      Cart is empty
    </v-alert>

    <v-row v-else>
      <v-col cols="12" md="8">
        <v-list lines="two">
          <v-list-item v-for="item in cartStore.items" :key="item.key">
            <v-list-item-title>{{ item.name }}</v-list-item-title>
            <v-list-item-subtitle>
              <span v-if="buildVariantText(item)">
                {{ buildVariantText(item) }} ·
              </span>
              {{ formatPrice(item.price) }} Ft · Qty: {{ item.qty }}
            </v-list-item-subtitle>

            <template #append>
              <v-btn icon variant="text" @click="cartStore.decrement(item.key)">
                <v-icon>mdi-minus</v-icon>
              </v-btn>
              <v-btn icon variant="text" @click="cartStore.increment(item.key)">
                <v-icon>mdi-plus</v-icon>
              </v-btn>
              <v-btn icon variant="text" @click="cartStore.remove(item.key)">
                <v-icon>mdi-delete</v-icon>
              </v-btn>
            </template>
          </v-list-item>
        </v-list>
      </v-col>

      <v-col cols="12" md="4">
        <v-card class="mb-4">
          <v-card-title>Coupon</v-card-title>
          <v-card-text>
            <v-text-field
              v-model="couponInput"
              label="Coupon"
              density="comfortable"
              hide-details
            />
            <v-btn
              class="mt-3"
              variant="tonal"
              @click="cartStore.applyCoupon(couponInput)"
            >
              Apply
            </v-btn>

            <v-alert
              v-if="cartStore.couponError"
              type="error"
              variant="tonal"
              class="mt-3"
            >
              {{ cartStore.couponError }}
            </v-alert>

            <v-alert
              v-if="cartStore.coupon.valid"
              type="success"
              variant="tonal"
              class="mt-3"
            >
              Coupon SAVE10 applied
            </v-alert>
          </v-card-text>
        </v-card>

        <v-card>
          <v-card-title>Summary</v-card-title>
          <v-card-text>
            <div class="text-body-1">Subtotal: {{ subtotalLabel }}</div>
            <div v-if="cartStore.discountAmount > 0" class="text-body-1 mt-2">
              Discount: -{{ discountLabel }}
            </div>
            <div class="text-body-1 mt-2">Total: {{ totalLabel }}</div>
          </v-card-text>
          <v-card-actions>
            <v-btn color="primary" to="/checkout">Go to checkout</v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
