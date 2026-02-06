import { createRouter, createWebHistory } from "vue-router";

const routes = [
  { path: "/", redirect: "/products" },
  {
    path: "/products",
    name: "products",
    component: () => import("../../pages/ProductListPage.vue"),
  },
  {
    path: "/product/:id",
    name: "product",
    component: () => import("../../pages/ProductDetailPage.vue"),
    props: true,
  },
  {
    path: "/cart",
    name: "cart",
    component: () => import("../../pages/CartPage.vue"),
  },
  {
    path: "/checkout",
    name: "checkout",
    component: () => import("../../pages/CheckoutPage.vue"),
  },
];

export default createRouter({
  history: createWebHistory(),
  routes,
});
