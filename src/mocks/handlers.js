import { http, HttpResponse, delay } from "msw";
import { products } from "./seed/products";

function maybeFail(rate = 0.05) {
  return Math.random() < rate;
}

export const handlers = [
  http.get("*/api/products", async ({ request }) => {
    await delay(400);

    if (maybeFail(0.03)) {
      return HttpResponse.json(
        { message: "Random mock error" },
        { status: 500 },
      );
    }

    const url = new URL(request.url);

    const category = url.searchParams.get("category");
    const inStock = url.searchParams.get("inStock");
    const minPrice = url.searchParams.get("minPrice");
    const maxPrice = url.searchParams.get("maxPrice");
    const sort = url.searchParams.get("sort");

    let list = [...products];

    if (category) list = list.filter((p) => p.category === category);

    if (inStock === "true") list = list.filter((p) => p.inStock === true);
    if (inStock === "false") list = list.filter((p) => p.inStock === false);

    const min = minPrice ? Number(minPrice) : null;
    const max = maxPrice ? Number(maxPrice) : null;

    if (Number.isFinite(min)) list = list.filter((p) => p.price >= min);
    if (Number.isFinite(max)) list = list.filter((p) => p.price <= max);

    if (sort === "price_asc") list.sort((a, b) => a.price - b.price);
    if (sort === "price_desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name_asc") list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === "popularity_desc")
      list.sort((a, b) => b.popularity - a.popularity);

    return HttpResponse.json({
      items: list,
      total: list.length,
      categories: Array.from(new Set(products.map((p) => p.category))),
      priceRange: {
        min: Math.min(...products.map((p) => p.price)),
        max: Math.max(...products.map((p) => p.price)),
      },
    });
  }),

  http.get("*/api/products/:id", async ({ params }) => {
    await delay(300);

    const item = products.find((p) => p.id === params.id);
    if (!item)
      return HttpResponse.json({ message: "Not found" }, { status: 404 });

    return HttpResponse.json(item);
  }),
];
