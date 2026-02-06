import { defineStore } from "pinia";
import { fetchProducts } from "../services/productsApi";

const defaultFilters = Object.freeze({
  category: null,
  inStock: null,
  minPrice: null,
  maxPrice: null,
  sort: "popularity_desc",
});

export const useProductsStore = defineStore("products", {
  state: () => ({
    items: [],
    total: 0,
    categories: [],
    priceRange: { min: 0, max: 0 },
    loading: false,
    error: "",
    filters: { ...defaultFilters },

    // internal
    _abortController: null,
  }),

  getters: {
    // True when user has applied any filter besides sorting.
    hasActiveFilters(state) {
      const { category, inStock, minPrice, maxPrice } = state.filters;
      return [category, inStock, minPrice, maxPrice].some(
        (value) => value !== null && value !== undefined && value !== "",
      );
    },
  },

  actions: {
    setFilter(key, value) {
      if (!Object.prototype.hasOwnProperty.call(this.filters, key)) return;
      this.filters[key] = value;
    },

    setFilters(partial = {}) {
      // keep unknown keys out
      const next = {};
      Object.keys(defaultFilters).forEach((k) => {
        if (Object.prototype.hasOwnProperty.call(partial, k))
          next[k] = partial[k];
      });

      this.$patch({ filters: { ...this.filters, ...next } });
    },

    resetFilters() {
      this.$patch({ filters: { ...defaultFilters } });
    },

    async loadProducts() {
      // cancel previous request if still in-flight
      if (this._abortController) this._abortController.abort();
      this._abortController = new AbortController();

      this.loading = true;
      this.error = "";

      try {
        const data = await fetchProducts(this.filters, {
          signal: this._abortController.signal,
        });

        this.items = data.items || [];
        this.total = data.total || 0;
        this.categories = data.categories || [];
        this.priceRange = data.priceRange || { min: 0, max: 0 };
      } catch (error) {
        // ignore abort errors (expected on fast filter changes)
        if (error?.name === "AbortError") return;
        this.error = error?.message || "Something went wrong";
      } finally {
        // only clear loading if this request wasn't aborted
        if (!this._abortController?.signal?.aborted) {
          this.loading = false;
        }
      }
    },
  },
});
