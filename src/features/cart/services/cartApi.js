// Cart API helper using product detail endpoint.
// Usage: const product = await fetchProductForCart(productId, { signal })

export async function fetchProductForCart(productId, options = {}) {
  const response = await fetch(`/api/products/${productId}`, {
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load product (${response.status})`);
  }

  return response.json();
}
