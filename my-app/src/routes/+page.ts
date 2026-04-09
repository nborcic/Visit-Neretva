import { spots } from "$lib/sampleData";
import type { PageLoad } from "./$types";

export const load: PageLoad = () => {
  return { spots };
};
