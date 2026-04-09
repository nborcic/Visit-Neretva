import { spots } from "$lib/sampleData";
export async function load({ url }: { url: URL }) {
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();

  if (!q) {
    return { spots: [] };
  }

  const results = spots.filter(
    (spot) =>
      spot.name.toLowerCase().includes(q) ||
      spot.description.toLowerCase().includes(q) ||
      spot.longDescription.toLowerCase().includes(q) ||
      spot.pic.toLowerCase().includes(q)
  );

  return { spots: results };
}
