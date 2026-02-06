<script setup>
import { computed, onMounted, reactive, ref } from "vue";
import { useCartStore } from "../features/cart/store/useCartStore";

const cartStore = useCartStore();

const formRef = ref(null);
const submitting = ref(false);
const success = ref(false);

const countries = ["Hungary", "Austria", "Slovakia", "Romania", "Croatia"];

const form = reactive({
  contact: {
    email: "",
    phone: "",
  },
  shipping: {
    fullName: "",
    country: "",
    zip: "",
    city: "",
    address: "",
  },
  billing: {
    different: false,
    fullName: "",
    country: "",
    zip: "",
    city: "",
    address: "",
  },
  payment: "",
  notes: "",
});

const formatPrice = (value) =>
  new Intl.NumberFormat("hu-HU").format(Number(value) || 0);

const calcLineTotal = (item) => Number(item.price) * Number(item.qty || 0);

const itemCountLabel = computed(() => `${cartStore.count} items`);
const subtotalLabel = computed(() => `${formatPrice(cartStore.subtotal)} Ft`);
const discountLabel = computed(
  () => `${formatPrice(cartStore.discountAmount)} Ft`,
);
const totalLabel = computed(() => `${formatPrice(cartStore.total)} Ft`);

const requiredRule = (value) => (!!value ? true : "Required");
const emailRule = (value) =>
  /.+@.+\..+/.test(value || "") ? true : "Invalid email";
const minLenRule = (min) => (value) =>
  (value || "").length >= min ? true : `Min ${min} characters`;
const numericMinLenRule = (min) => (value) =>
  /^[0-9]+$/.test(value || "") && (value || "").length >= min
    ? true
    : `Min ${min} digits`;

const submitOrder = async () => {
  if (!formRef.value || submitting.value || !cartStore.hasItems) return;

  const result = await formRef.value.validate();
  if (!result.valid) return;

  submitting.value = true;
  await new Promise((resolve) => setTimeout(resolve, 600));

  cartStore.clear();
  success.value = true;
  submitting.value = false;
};

onMounted(() => {
  cartStore.init();
});
</script>

<template>
  <v-container>
    <v-alert v-if="success" type="success" variant="tonal" class="mb-4">
      Order placed successfully
    </v-alert>

    <v-btn v-if="success" to="/products" color="primary" class="mb-6">
      Back to products
    </v-btn>

    <template v-if="!success">
      <v-alert v-if="!cartStore.hasItems" type="info" variant="tonal">
        Cart is empty
      </v-alert>

      <v-btn
        v-if="!cartStore.hasItems"
        to="/products"
        color="primary"
        class="mt-4"
      >
        Back to products
      </v-btn>

      <v-row v-else>
        <v-col cols="12" md="8">
          <v-card>
            <v-card-title>Checkout</v-card-title>
            <v-divider />
            <v-card-text>
              <v-form ref="formRef" @submit.prevent="submitOrder">
                <div class="text-subtitle-1 mb-2">Contact</div>
                <v-text-field
                  v-model="form.contact.email"
                  label="Email"
                  type="email"
                  :rules="[requiredRule, emailRule]"
                  density="comfortable"
                  class="mb-4"
                />
                <v-text-field
                  v-model="form.contact.phone"
                  label="Phone"
                  :rules="[requiredRule, minLenRule(8)]"
                  density="comfortable"
                  class="mb-6"
                />

                <div class="text-subtitle-1 mb-2">Shipping address</div>
                <v-text-field
                  v-model="form.shipping.fullName"
                  label="Full name"
                  :rules="[requiredRule]"
                  density="comfortable"
                  class="mb-4"
                />
                <v-select
                  v-model="form.shipping.country"
                  label="Country"
                  :items="countries"
                  :rules="[requiredRule]"
                  density="comfortable"
                  class="mb-4"
                />
                <v-row>
                  <v-col cols="12" md="4">
                    <v-text-field
                      v-model="form.shipping.zip"
                      label="ZIP"
                      :rules="[requiredRule, numericMinLenRule(4)]"
                      density="comfortable"
                    />
                  </v-col>
                  <v-col cols="12" md="8">
                    <v-text-field
                      v-model="form.shipping.city"
                      label="City"
                      :rules="[requiredRule]"
                      density="comfortable"
                    />
                  </v-col>
                </v-row>
                <v-text-field
                  v-model="form.shipping.address"
                  label="Address line"
                  :rules="[requiredRule]"
                  density="comfortable"
                  class="mb-6"
                />

                <v-checkbox
                  v-model="form.billing.different"
                  label="Billing address is different"
                  class="mb-4"
                />

                <template v-if="form.billing.different">
                  <div class="text-subtitle-1 mb-2">Billing address</div>
                  <v-text-field
                    v-model="form.billing.fullName"
                    label="Full name"
                    :rules="[requiredRule]"
                    density="comfortable"
                    class="mb-4"
                  />
                  <v-select
                    v-model="form.billing.country"
                    label="Country"
                    :items="countries"
                    :rules="[requiredRule]"
                    density="comfortable"
                    class="mb-4"
                  />
                  <v-row>
                    <v-col cols="12" md="4">
                      <v-text-field
                        v-model="form.billing.zip"
                        label="ZIP"
                        :rules="[requiredRule, numericMinLenRule(4)]"
                        density="comfortable"
                      />
                    </v-col>
                    <v-col cols="12" md="8">
                      <v-text-field
                        v-model="form.billing.city"
                        label="City"
                        :rules="[requiredRule]"
                        density="comfortable"
                      />
                    </v-col>
                  </v-row>
                  <v-text-field
                    v-model="form.billing.address"
                    label="Address line"
                    :rules="[requiredRule]"
                    density="comfortable"
                    class="mb-6"
                  />
                </template>

                <div class="text-subtitle-1 mb-2">Payment method</div>
                <v-radio-group
                  v-model="form.payment"
                  :rules="[requiredRule]"
                  class="mb-6"
                >
                  <v-radio label="Card" value="card" />
                  <v-radio label="Cash on delivery" value="cash_on_delivery" />
                </v-radio-group>

                <v-textarea
                  v-model="form.notes"
                  label="Notes (optional)"
                  :counter="300"
                  :maxlength="300"
                  rows="3"
                  density="comfortable"
                  class="mb-6"
                />

                <v-btn
                  type="submit"
                  color="primary"
                  :loading="submitting"
                  :disabled="submitting || !cartStore.hasItems"
                >
                  Place order
                </v-btn>
              </v-form>
            </v-card-text>
          </v-card>
        </v-col>

        <v-col cols="12" md="4">
          <v-card>
            <v-card-title>Order summary</v-card-title>
            <v-divider />
            <v-card-text>
              <div class="text-body-2 mb-3">{{ itemCountLabel }}</div>

              <v-list density="compact">
                <v-list-item v-for="item in cartStore.items" :key="item.key">
                  <v-list-item-title>{{ item.name }}</v-list-item-title>
                  <v-list-item-subtitle>
                    Qty: {{ item.qty }} ·
                    {{ formatPrice(calcLineTotal(item)) }} Ft
                  </v-list-item-subtitle>
                </v-list-item>
              </v-list>

              <v-divider class="my-4" />
              <div class="text-body-1">Subtotal: {{ subtotalLabel }}</div>
              <div v-if="cartStore.discountAmount > 0" class="text-body-1 mt-2">
                Discount: -{{ discountLabel }}
              </div>
              <div class="text-body-1 mt-2">Total: {{ totalLabel }}</div>
            </v-card-text>
            <v-card-actions>
              <v-btn
                color="primary"
                :loading="submitting"
                :disabled="submitting || !cartStore.hasItems"
                @click="submitOrder"
              >
                Place order
              </v-btn>
            </v-card-actions>
          </v-card>
        </v-col>
      </v-row>
    </template>
  </v-container>
</template>
