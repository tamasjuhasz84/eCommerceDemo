// API helper for product detail.
// Usage: const product = await fetchProductById(id, { signal })

export async function fetchProductById(id, options = {}) {
  const response = await fetch(`/api/products/${id}`, {
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load product (${response.status})`);
  }

  return response.json();
}
