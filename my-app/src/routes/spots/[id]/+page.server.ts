import { fail } from "@sveltejs/kit";
import { spots } from "$lib/sampleData";
import { getSpotRatingStats, saveSpotRating } from "$lib/server/ratings";
import type { Actions, PageServerLoad } from "./$types";

export const load: PageServerLoad = async ({ params }) => {
  const spotId = Number(params.id);

  if (!Number.isInteger(spotId)) {
    return fail(400, { message: "Invalid spot id" });
  }

  const spot = spots.find((s) => s.id === spotId);

  if (!spot) {
    return fail(404, { message: "Spot not found" });
  }

  const savedRatings = await getSpotRatingStats(spotId);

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
    
    const updatedRatings = await saveSpotRating(spotId, selRating);
    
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
