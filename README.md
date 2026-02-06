🛍️ eCommerce Demo – Vue 3 Frontend Portfolio Project

A feature-rich frontend e-commerce demo built with modern Vue 3 architecture.
The goal of this project is to demonstrate real-world state management, routing, API interaction patterns, and UI logic — not just UI components.

⚡ Fully client-side app with mocked backend using MSW

🚀 Tech Stack
Layer Tech
Frontend Vue 3 (Composition API)
UI Framework Vuetify 3
State Management Pinia
Routing Vue Router
Mock API MSW (Mock Service Worker)
Build Tool Vite
✨ Features
🛒 Product Listing

Server-driven filtering via query parameters

Category, stock, sorting filters

Price range slider with debounce

Route ↔ filter state synchronization

Loading and error handling

📦 Product Detail

Image gallery with thumbnails

Variant selection (color, size)

Auto-selection when only one variant exists

Quantity selector

Add-to-cart validation

AbortController request handling

🛍️ Shopping Cart

Variant-aware cart item identity

Quantity increment / decrement

Item removal

Persistent cart (localStorage)

Subtotal calculation

🎟 Coupon System

Coupon code support (SAVE10)

Discount calculation in cart & checkout

Backward-compatible storage format

💳 Checkout Flow

Multi-section checkout form

Shipping & optional billing address

Form validation using Vuetify rules

Order summary with discount + total

Simulated order submission

Cart reset on success

🧠 Architecture Highlights

Feature-based folder structure

API layer separated from UI logic

Pinia stores per domain (products, cart, checkout)

MSW simulates backend endpoints

URL-driven state for filters

Derived state via getters (totals, discounts)

This project demonstrates frontend architectural thinking, not just UI.

🖥️ Running the Project
npm install
npm run dev

MSW runs automatically in development mode.

📁 Project Structure (simplified)
src/
features/
products/
cart/
pages/
ProductListPage.vue
ProductDetailPage.vue
CartPage.vue
CheckoutPage.vue
mocks/
handlers.js
app/
vuetify.js

🎯 Purpose

This project was created as a portfolio piece to showcase:

Realistic frontend architecture

Complex state flows

E-commerce domain logic

Clean Vue 3 Composition API patterns

📌 Notes

This is a frontend-only demo app.
All backend behavior is simulated via MSW.
