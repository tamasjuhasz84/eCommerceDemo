import { defineStore } from "pinia";
import { fetchProductForCart } from "../services/cartApi";

const STORAGE_KEY = "ecom_cart_v1";

const normalizeQty = (value) => {
  const parsed = Number.parseInt(value, 10);
  if (Number.isNaN(parsed)) return 1;
  return Math.max(1, parsed);
};

export const useCartStore = defineStore("cart", {
  state: () => ({
    items: [],
    loading: false,
    error: "",
    coupon: { code: "", valid: false },
    couponError: "",
    _abortController: null,
    _initialized: false,
  }),

  getters: {
    count(state) {
      return state.items.reduce((sum, item) => sum + item.qty, 0);
    },
    subtotal(state) {
      return state.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    },
    discountRate(state) {
      return state.coupon?.valid ? 0.1 : 0;
    },
    discountAmount() {
      return Math.round(this.subtotal * this.discountRate);
    },
    total() {
      return this.subtotal - this.discountAmount;
    },
    hasItems(state) {
      return state.items.length > 0;
    },
  },

  actions: {
    init() {
      this._ensureInitialized();
    },

    _ensureInitialized() {
      if (this._initialized) return;
      this._initialized = true;
      this.syncFromStorage();
    },

    buildKey({ productId, color, size }) {
      return `${productId}|${color || ""}|${size || ""}`;
    },

    findItemIndex(key) {
      return this.items.findIndex((item) => item.key === key);
    },

    setQty(key, qty) {
      this._ensureInitialized();
      const index = this.findItemIndex(key);
      if (index === -1) return;
      this.items[index].qty = normalizeQty(qty);
      this.syncToStorage();
    },

    increment(key) {
      this._ensureInitialized();
      const index = this.findItemIndex(key);
      if (index === -1) return;
      this.items[index].qty += 1;
      this.syncToStorage();
    },

    decrement(key) {
      this._ensureInitialized();
      const index = this.findItemIndex(key);
      if (index === -1) return;
      this.items[index].qty = Math.max(1, this.items[index].qty - 1);
      this.syncToStorage();
    },

    remove(key) {
      this._ensureInitialized();
      this.items = this.items.filter((item) => item.key !== key);
      this.syncToStorage();
    },

    clear() {
      this._ensureInitialized();
      this.items = [];
      this.syncToStorage();
    },

    applyCoupon(code) {
      this._ensureInitialized();
      const normalized = String(code || "")
        .trim()
        .toUpperCase();

      if (!normalized) {
        this.coupon = { code: "", valid: false };
        this.couponError = "";
        this.syncToStorage();
        return;
      }

      if (normalized === "SAVE10") {
        this.coupon = { code: "SAVE10", valid: true };
        this.couponError = "";
        this.syncToStorage();
        return;
      }

      this.coupon = { code: normalized, valid: false };
      this.couponError = "Invalid coupon";
      this.syncToStorage();
    },

    clearCoupon() {
      this._ensureInitialized();
      this.coupon = { code: "", valid: false };
      this.couponError = "";
      this.syncToStorage();
    },

    async addToCart({ productId, color, size, qty }) {
      this._ensureInitialized();
      if (!productId) return;

      if (this._abortController) {
        this._abortController.abort();
      }

      const controller = new AbortController();
      this._abortController = controller;

      this.loading = true;
      this.error = "";

      try {
        const product = await fetchProductForCart(productId, {
          signal: controller.signal,
        });

        if (!product?.inStock) {
          this.error = "This product is out of stock.";
          return;
        }

        const key = this.buildKey({ productId, color, size });
        const index = this.findItemIndex(key);
        const nextQty = normalizeQty(qty);

        if (index >= 0) {
          this.items[index].qty += nextQty;
        } else {
          this.items.push({
            key,
            productId: String(productId),
            name: product.name,
            price: Number(product.price) || 0,
            originalPrice: product.originalPrice ?? null,
            image: product.images?.[0] || null,
            color: color || null,
            size: size || null,
            qty: nextQty,
            inStock: !!product.inStock,
          });
        }

        this.syncToStorage();
      } catch (error) {
        if (error?.name === "AbortError") return;
        this.error = error?.message || "Failed to add item to cart";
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

    syncFromStorage() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this.items = parsed.map((item) => ({
            ...item,
            qty: normalizeQty(item.qty),
          }));
          this.coupon = { code: "", valid: false };
          this.couponError = "";
          return;
        }

        if (parsed && typeof parsed === "object") {
          const items = Array.isArray(parsed.items) ? parsed.items : [];
          this.items = items.map((item) => ({
            ...item,
            qty: normalizeQty(item.qty),
          }));
          this.coupon = parsed.coupon || { code: "", valid: false };
          this.couponError = "";
        }
      } catch {
        this.items = [];
        this.coupon = { code: "", valid: false };
        this.couponError = "";
      }
    },

    syncToStorage() {
      try {
        localStorage.setItem(
          STORAGE_KEY,
          JSON.stringify({
            items: this.items,
            coupon: this.coupon,
          }),
        );
      } catch {
        // Ignore storage errors
      }
    },
  },
});
