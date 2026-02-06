<script setup>
import { computed, onMounted, ref, watch } from "vue";
import { useRoute } from "vue-router";
import { useProductDetailStore } from "../features/products/store/useProductDetailStore";
import { useCartStore } from "../features/cart/store/useCartStore";

const props = defineProps({
  id: [String, Number],
});

const route = useRoute();
const store = useProductDetailStore();
const cartStore = useCartStore();

const activeImageIndex = ref(0);

const productId = computed(() => props.id ?? route.params.id);
const product = computed(() => store.product);
const images = computed(() => product.value?.images || []);
const activeImage = computed(() => images.value[activeImageIndex.value] || "");
const colors = computed(() => product.value?.variants?.color || []);
const sizes = computed(() => product.value?.variants?.size || []);

const qtyModel = computed({
  get: () => store.selected.qty,
  set: (value) => {
    const parsed = Number.parseInt(value, 10);
    const next = Number.isNaN(parsed) ? 1 : Math.max(1, parsed);
    store.setSelected("qty", next);
  },
});

const setActiveImage = (index) => {
  activeImageIndex.value = index;
};

const handleAddToCart = () => {
  if (!product.value) return;
  cartStore.addToCart({
    productId: product.value.id,
    color: store.selected.color,
    size: store.selected.size,
    qty: store.selected.qty,
  });
};

watch(
  () => productId.value,
  (id) => {
    if (!id) return;
    store.loadProduct(id);
  },
  { immediate: true },
);

watch(
  () => product.value,
  () => {
    activeImageIndex.value = 0;
  },
);

onMounted(() => {
  cartStore.init();
});
</script>

<template>
  <v-container>
    <v-btn to="/products" variant="text">Back to products</v-btn>

    <v-progress-linear
      v-if="store.loading"
      indeterminate
      color="primary"
      class="mb-4"
    />

    <v-alert v-if="store.error" type="error" variant="tonal" class="mb-4">
      {{ store.error }}
    </v-alert>

    <v-row v-if="product">
      <v-col cols="12" md="6">
        <v-img :src="activeImage" height="360" cover />
        <v-slide-group class="mt-4" show-arrows>
          <v-slide-group-item
            v-for="(img, index) in images"
            :key="`${product.id}-${index}`"
          >
            <v-card
              variant="outlined"
              class="mr-2"
              :elevation="activeImageIndex === index ? 2 : 0"
              @click="setActiveImage(index)"
            >
              <v-img :src="img" height="80" width="120" cover />
            </v-card>
          </v-slide-group-item>
        </v-slide-group>
      </v-col>

      <v-col cols="12" md="6">
        <v-card>
          <v-card-title>{{ product.name }}</v-card-title>
          <v-card-subtitle>
            <span>{{ product.category }}</span>
            <v-chip
              class="ml-2"
              :color="product.inStock ? 'success' : 'error'"
              size="small"
              variant="tonal"
            >
              {{ product.inStock ? "In stock" : "Out of stock" }}
            </v-chip>
          </v-card-subtitle>

          <v-card-text>
            <div class="text-h6">
              {{ product.price }} Ft
              <span
                v-if="product.originalPrice"
                class="text-decoration-line-through text-medium-emphasis ml-2"
              >
                {{ product.originalPrice }} Ft
              </span>
            </div>

            <div class="mt-3">{{ product.description }}</div>

            <v-alert
              v-if="cartStore.error"
              type="error"
              variant="tonal"
              class="mt-4"
            >
              {{ cartStore.error }}
            </v-alert>

            <v-select
              v-if="colors.length"
              class="mt-4"
              label="Color"
              :items="colors"
              v-model="store.selected.color"
              density="comfortable"
              hide-details
            />

            <v-select
              v-if="sizes.length"
              class="mt-4"
              label="Size"
              :items="sizes"
              v-model="store.selected.size"
              density="comfortable"
              hide-details
            />

            <v-text-field
              class="mt-4"
              label="Quantity"
              type="number"
              min="1"
              v-model="qtyModel"
              density="comfortable"
              hide-details
            />
          </v-card-text>

          <v-card-actions>
            <v-btn
              color="primary"
              :disabled="!store.canAddToCart"
              @click="handleAddToCart"
            >
              Add to cart
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
