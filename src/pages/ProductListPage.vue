<script setup>
import { computed, nextTick, onMounted, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import { useProductsStore } from "../features/products/store/useProductsStore";

const store = useProductsStore();
const route = useRoute();
const router = useRouter();

const isSyncingFromRoute = ref(false);
const isSyncingToRoute = ref(false);
const filterDebounceId = ref(null);
const priceCommitId = ref(null);
const priceModel = ref([0, 0]);

const categoryOptions = computed(() => ["All", ...store.categories]);
const stockOptions = ["All", "In stock", "Out of stock"];
const sortOptions = [
  { title: "Popularity (desc)", value: "popularity_desc" },
  { title: "Price (asc)", value: "price_asc" },
  { title: "Price (desc)", value: "price_desc" },
  { title: "Name (A-Z)", value: "name_asc" },
];

const categoryModel = computed({
  get: () => (store.filters.category ? store.filters.category : "All"),
  set: (value) => {
    store.setFilter("category", value === "All" ? null : value);
  },
});

const stockModel = computed({
  get: () => {
    if (store.filters.inStock === "true") return "In stock";
    if (store.filters.inStock === "false") return "Out of stock";
    return "All";
  },
  set: (value) => {
    const mapped =
      value === "In stock" ? "true" : value === "Out of stock" ? "false" : null;
    store.setFilter("inStock", mapped);
  },
});

const sortModel = computed({
  get: () => store.filters.sort,
  set: (value) => {
    store.setFilter("sort", value);
  },
});

const getStockLabel = (product) =>
  product.inStock ? "In stock" : "Out of stock";

const formatPrice = (value) =>
  new Intl.NumberFormat("hu-HU").format(Number(value) || 0);

const priceLabel = computed(() => {
  const [min, max] = priceModel.value;
  return `Price: ${formatPrice(min)} – ${formatPrice(max)} Ft`;
});

const getQueryValue = (query, key) => {
  const value = query?.[key];
  if (Array.isArray(value)) return value[0];
  return value ?? null;
};

const parseIntOrNull = (value) => {
  const parsed = Number.parseInt(value, 10);
  return Number.isNaN(parsed) ? null : parsed;
};

const parseFiltersFromQuery = (query) => {
  const category = getQueryValue(query, "category");
  const inStock = getQueryValue(query, "inStock");
  const minPrice = parseIntOrNull(getQueryValue(query, "minPrice"));
  const maxPrice = parseIntOrNull(getQueryValue(query, "maxPrice"));
  const sort = getQueryValue(query, "sort") || "popularity_desc";

  return {
    category: category || null,
    inStock: inStock === "true" || inStock === "false" ? inStock : null,
    minPrice,
    maxPrice,
    sort,
  };
};

const buildQueryFromFilters = (filters) => {
  const query = {};

  Object.entries(filters).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") return;
    query[key] = String(value);
  });

  return query;
};

const stableStringify = (query) => {
  const entries = Object.entries(query || {})
    .map(([key, value]) => [key, Array.isArray(value) ? value[0] : value])
    .filter(([, value]) => value !== undefined)
    .sort(([a], [b]) => a.localeCompare(b));

  return JSON.stringify(Object.fromEntries(entries));
};

const clampPrice = (value, min, max) => {
  if (min === null || min === undefined) return value;
  if (max === null || max === undefined) return value;
  return Math.min(Math.max(value, min), max);
};

const updatePriceModelFromStore = () => {
  const rangeMin = store.priceRange.min ?? 0;
  const rangeMax = store.priceRange.max ?? 0;
  const hasRange = Number.isFinite(rangeMin) && Number.isFinite(rangeMax);

  if (!hasRange) {
    priceModel.value = [0, 0];
    return;
  }

  const fallbackMin = store.filters.minPrice ?? rangeMin;
  const fallbackMax = store.filters.maxPrice ?? rangeMax;

  const clampedMin = clampPrice(fallbackMin, rangeMin, rangeMax);
  const clampedMax = clampPrice(fallbackMax, rangeMin, rangeMax);

  const nextMin = Math.min(clampedMin, clampedMax);
  const nextMax = Math.max(clampedMin, clampedMax);

  priceModel.value = [nextMin, nextMax];
};

const applyPriceFilters = (value) => {
  const rangeMin = store.priceRange.min ?? 0;
  const rangeMax = store.priceRange.max ?? 0;

  if (rangeMin === rangeMax) {
    store.setFilters({ minPrice: null, maxPrice: null });
    return;
  }

  const min = clampPrice(value[0], rangeMin, rangeMax);
  const max = clampPrice(value[1], rangeMin, rangeMax);
  const finalMin = Math.min(min, max);
  const finalMax = Math.max(min, max);

  const isFullRange = finalMin === rangeMin && finalMax === rangeMax;

  store.setFilters({
    minPrice: isFullRange ? null : finalMin,
    maxPrice: isFullRange ? null : finalMax,
  });
};

const onPriceUpdate = (value) => {
  if (!Array.isArray(value) || value.length < 2) return;
  const rangeMin = store.priceRange.min ?? 0;
  const rangeMax = store.priceRange.max ?? 0;
  const min = clampPrice(value[0], rangeMin, rangeMax);
  const max = clampPrice(value[1], rangeMin, rangeMax);
  priceModel.value = [min, max];
};

const commitPriceFilters = (value) => {
  if (priceCommitId.value) {
    clearTimeout(priceCommitId.value);
  }

  priceCommitId.value = setTimeout(() => {
    const nextValue = Array.isArray(value) ? value : priceModel.value;
    applyPriceFilters(nextValue);
    priceCommitId.value = null;
  }, 200);
};

const resetPriceFilters = () => {
  if (priceCommitId.value) {
    clearTimeout(priceCommitId.value);
    priceCommitId.value = null;
  }

  store.setFilters({ minPrice: null, maxPrice: null });
  updatePriceModelFromStore();
};

const syncFiltersFromRoute = async (query) => {
  isSyncingFromRoute.value = true;
  store.setFilters(parseFiltersFromQuery(query));
  await nextTick();
  isSyncingFromRoute.value = false;
};

const scheduleLoad = () => {
  if (filterDebounceId.value) {
    clearTimeout(filterDebounceId.value);
  }

  filterDebounceId.value = setTimeout(() => {
    store.loadProducts();
    filterDebounceId.value = null;
  }, 200);
};

watch(
  () => store.filters,
  async (filters) => {
    if (isSyncingFromRoute.value) return;

    const nextQuery = buildQueryFromFilters(filters);
    const currentQuery = route.query || {};

    if (stableStringify(nextQuery) !== stableStringify(currentQuery)) {
      isSyncingToRoute.value = true;
      try {
        await router.replace({ query: nextQuery });
      } finally {
        isSyncingToRoute.value = false;
      }
    }

    scheduleLoad();
  },
  { deep: true, immediate: true },
);

watch(
  () => [
    store.priceRange.min,
    store.priceRange.max,
    store.filters.minPrice,
    store.filters.maxPrice,
  ],
  () => {
    updatePriceModelFromStore();
  },
  { immediate: true },
);

watch(
  () => route.query,
  (query) => {
    const nextFilters = parseFiltersFromQuery(query);
    const nextComparable = buildQueryFromFilters(nextFilters);
    const currentComparable = buildQueryFromFilters(store.filters);

    if (
      stableStringify(nextComparable) === stableStringify(currentComparable)
    ) {
      return;
    }

    syncFiltersFromRoute(query);
  },
);

onMounted(() => {
  syncFiltersFromRoute(route.query);
});
</script>

<template>
  <v-container>
    <v-row class="mb-4" density="compact">
      <v-col cols="12" md="4">
        <v-select
          label="Category"
          :items="categoryOptions"
          v-model="categoryModel"
          density="comfortable"
          hide-details
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-select
          label="Stock"
          :items="stockOptions"
          v-model="stockModel"
          density="comfortable"
          hide-details
        />
      </v-col>

      <v-col cols="12" md="4">
        <v-select
          label="Sort"
          :items="sortOptions"
          item-title="title"
          item-value="value"
          v-model="sortModel"
          density="comfortable"
          hide-details
        />
      </v-col>
    </v-row>

    <v-row class="mb-4 align-center" density="compact">
      <v-col cols="12" md="8">
        <v-range-slider
          :min="store.priceRange.min"
          :max="store.priceRange.max"
          :step="100"
          :model-value="priceModel"
          thumb-label="auto"
          :disabled="
            store.loading || store.priceRange.min === store.priceRange.max
          "
          @update:modelValue="
            (val) => {
              onPriceUpdate(val);
              commitPriceFilters(val);
            }
          "
        />
      </v-col>
      <v-col cols="12" md="2">
        <div class="text-body-2 text-medium-emphasis">{{ priceLabel }}</div>
      </v-col>
      <v-col cols="12" md="2">
        <v-btn
          variant="tonal"
          size="small"
          :disabled="store.loading"
          @click="resetPriceFilters"
        >
          Reset price
        </v-btn>
      </v-col>
    </v-row>

    <v-progress-linear
      v-if="store.loading"
      indeterminate
      color="primary"
      class="mb-4"
    />

    <v-alert v-if="store.error" type="error" variant="tonal" class="mb-4">
      {{ store.error }}
    </v-alert>

    <v-alert
      v-if="!store.loading && !store.error && store.items.length === 0"
      type="info"
      variant="tonal"
      class="mb-4"
    >
      No products found for the selected filters.
    </v-alert>

    <v-row>
      <v-col
        v-for="product in store.items"
        :key="product.id"
        cols="12"
        sm="6"
        lg="4"
      >
        <v-card>
          <v-card-title>{{ product.name }}</v-card-title>
          <v-card-subtitle>
            {{ product.category }} • {{ getStockLabel(product) }}
          </v-card-subtitle>
          <v-card-text>
            <div>
              <span>{{ product.price }} Ft</span>
              <span
                v-if="product.originalPrice"
                class="text-decoration-line-through text-medium-emphasis ml-2"
              >
                {{ product.originalPrice }} Ft
              </span>
            </div>
          </v-card-text>
          <v-card-actions>
            <v-btn
              :to="`/product/${product.id}`"
              variant="tonal"
              :disabled="!product.inStock"
            >
              View details
            </v-btn>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>
