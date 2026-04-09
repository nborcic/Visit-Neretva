import { spots } from "$lib/sampleData";
import type { PageServerLoad } from "./$types";

export const load: PageServerLoad = async () => {
  return { spots };
}
