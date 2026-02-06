import { defineStore } from "pinia";
import { fetchProductById } from "../services/productDetailApi";

const defaultSelection = Object.freeze({
  color: null,
  size: null,
  qty: 1,
});

export const useProductDetailStore = defineStore("productDetail", {
  state: () => ({
    product: null,
    loading: false,
    error: "",
    selected: { ...defaultSelection },
    _abortController: null,
  }),

  getters: {
    canAddToCart(state) {
      if (!state.product || !state.product.inStock) return false;

      const colors = state.product?.variants?.color || [];
      const sizes = state.product?.variants?.size || [];

      if (colors.length > 0 && !state.selected.color) return false;
      if (sizes.length > 0 && !state.selected.size) return false;

      return Number(state.selected.qty) >= 1;
    },
  },

  actions: {
    resetSelection() {
      this.selected = { ...defaultSelection };
    },

    setSelected(key, value) {
      if (!Object.prototype.hasOwnProperty.call(this.selected, key)) return;
      this.selected[key] = value;
    },

    async loadProduct(id) {
      if (!id) return;

      if (this._abortController) {
        this._abortController.abort();
      }

      const controller = new AbortController();
      this._abortController = controller;

      this.loading = true;
      this.error = "";

      try {
        const product = await fetchProductById(id, {
          signal: controller.signal,
        });
        this.product = product;
        this.resetSelection();

        const colors = product?.variants?.color || [];
        const sizes = product?.variants?.size || [];

        if (colors.length === 1) {
          this.selected.color = colors[0];
        }

        if (sizes.length === 1) {
          this.selected.size = sizes[0];
        }
      } catch (error) {
        if (error?.name === "AbortError") return;
        this.error = error?.message || "Failed to load product";
      } finally {
        if (
          this._abortController === controller &&
          !controller.signal.aborted
        ) {
          this._abortController = null;
          this.loading = false;
        }
      }
    },
  },
});
