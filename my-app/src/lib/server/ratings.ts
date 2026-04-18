import { MONGODB_DB_NAME, MONGODB_URI } from "$env/static/private";
import { MongoClient } from "mongodb";

const databaseName = MONGODB_DB_NAME || "visit_neretva";
const collectionName = "ratings";

let cachedClient: MongoClient | null = null;

function getClient(): MongoClient {
  if (!MONGODB_URI) {
    throw new Error("Missing MONGODB_URI env variable");
  }

  if (!cachedClient) {
    // Defaults are 30s — spot pages felt "stuck" when Atlas/network was slow or blocked.
    cachedClient = new MongoClient(MONGODB_URI, {
      serverSelectionTimeoutMS: 5_000,
      connectTimeoutMS: 5_000,
      socketTimeoutMS: 10_000,
    });
  }

  return cachedClient;
}

function resetClient() {
  cachedClient = null;
}

async function getCollection() {
  try {
    const client = getClient();
    await client.connect();
    return client.db(databaseName).collection(collectionName);
  } catch (err) {
    resetClient();
    throw err;
  }
}

export type RatingStats = {
  averageRating: number;
  numRating: number;
};

export async function getSpotRatingStats(
  spotId: number
): Promise<RatingStats | null> {
  const ratings = await getCollection();

  const result = await ratings
    .aggregate<{ averageRating: number; numRating: number }>([
      { $match: { spotId } },
      {
        $group: {
          _id: "$spotId",
          averageRating: { $avg: "$rating" },
          numRating: { $sum: 1 },
        },
      },
    ])
    .next();

  if (!result) {
    return null;
  }

  return {
    averageRating: Number(result.averageRating.toFixed(1)),
    numRating: result.numRating,
  };
}

export async function saveSpotRating(
  spotId: number,
  rating: number
): Promise<RatingStats> {
  const ratings = await getCollection();

  await ratings.insertOne({
    spotId,
    rating,
    createdAt: new Date(),
  });

  const updatedStats = await getSpotRatingStats(spotId);

  if (!updatedStats) {
    throw new Error("Failed to calculate rating stats after insert");
  }

  return updatedStats;
}
