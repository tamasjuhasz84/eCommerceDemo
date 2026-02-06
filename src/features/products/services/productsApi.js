// Product API helper for the listing page.
// Usage: const data = await fetchProducts(store.filters)

const buildQueryString = (filters = {}) => {
  const params = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value === null || value === undefined || value === "") return;
    params.set(key, String(value));
  });

  const query = params.toString();
  return query ? `?${query}` : "";
};

export async function fetchProducts(filters, options = {}) {
  const query = buildQueryString(filters);
  const response = await fetch(`/api/products${query}`, {
    signal: options.signal,
  });

  if (!response.ok) {
    throw new Error(`Failed to load products (${response.status})`);
  }

  return response.json();
}
