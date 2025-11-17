// library/off.js
const UA = "SmartMealTracker/0.1 (ronan@example.com)";

function pickNumber(n) {
  const x = typeof n === "number" ? n : Number(n);
  return Number.isFinite(x) ? x : undefined;
}

export async function searchFoods(q) {
  if (!q || !q.trim()) return [];
  const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=20&nocache=1`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  const data = await res.json();

  return (data?.products ?? []).map((p) => ({
    id: p._id || p.code,
    name: p.product_name || p.generic_name || "Unknown",
    brand: p.brands || "",
    barcode: p.code,
    energy_kcal_100g: pickNumber(p.nutriments?.["energy-kcal_100g"]),
    protein_100g:     pickNumber(p.nutriments?.["proteins_100g"]),
    carbs_100g:       pickNumber(p.nutriments?.["carbohydrates_100g"]),
    fat_100g:         pickNumber(p.nutriments?.["fat_100g"]),
  }));
}

export async function getProductByBarcode(barcode) {
  const url = `https://world.openfoodfacts.org/api/v0/product/${encodeURIComponent(barcode)}.json`;
  const res = await fetch(url, { headers: { "User-Agent": UA } });
  const data = await res.json();
  const p = data?.product;
  if (!p) return null;
  return {
    id: p._id || p.code,
    name: p.product_name || p.generic_name || "Unknown",
    brand: p.brands || "",
    barcode: p.code,
    energy_kcal_100g: p.nutriments?.["energy-kcal_100g"],
    protein_100g:     p.nutriments?.["proteins_100g"],
    carbs_100g:       p.nutriments?.["carbohydrates_100g"],
    fat_100g:         p.nutriments?.["fat_100g"],
  };
}
