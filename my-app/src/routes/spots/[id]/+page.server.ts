import { fail } from "@sveltejs/kit";
import { spots } from "$lib/sampleData";
import { getSpotRatingStats, saveSpotRating } from "$lib/server/ratings";
import type { Actions, PageServerLoad } from "./$types";

export const prerender = false;

export const load: PageServerLoad = async ({ params }) => {
  const spotId = Number(params.id);

  if (!Number.isInteger(spotId)) {
    return fail(400, { message: "Invalid spot id" });
  }

  const spot = spots.find((s) => s.id === spotId);

  if (!spot) {
    return fail(404, { message: "Spot not found" });
  }

  let savedRatings = null;
  try {
    // Never block navigation on DB; worst case matches Mongo timeouts (~5s), not 30s.
    const timeoutMs = 4_000;
    savedRatings = await Promise.race([
      getSpotRatingStats(spotId),
      new Promise<null>((resolve) => setTimeout(() => resolve(null), timeoutMs)),
    ]);
  } catch (dbError) {
    console.error("Failed to fetch rating stats:", dbError);
  }

  if (!savedRatings) {
    return spot;
  }

  return {
    ...spot,
    averageRating: savedRatings.averageRating,
    numRating: savedRatings.numRating,
  };
};

export const actions: Actions = {
  myform: async ({ request }) => {
    const formData = await request.formData();
    const spotId = Number(formData.get("spotId"));
    const selRating = Number(formData.get("selRating"));

    if (!Number.isInteger(spotId) || !Number.isInteger(selRating)) {
      return fail(400, { message: "Invalid rating payload" });
    }

    if (selRating < 1 || selRating > 5) {
      return fail(400, { message: "Rating must be 1-5" });
    }

    const spot = spots.find((s) => s.id === spotId);

    if (!spot) {
      return fail(404, { message: "Spot not found" });
    }
    
    let updatedRatings;
    try {
      updatedRatings = await saveSpotRating(spotId, selRating);
    } catch (dbError) {
      console.error("Failed to save spot rating:", dbError);
      return fail(500, { message: "Rating service is unavailable" });
    }
    
    spot.numRating = updatedRatings.numRating;
    spot.averageRating = updatedRatings.averageRating;

    return {
      success: true,
      rating: selRating,
      averageRating: updatedRatings.averageRating,
      numRating: updatedRatings.numRating,
    };
  },
};
