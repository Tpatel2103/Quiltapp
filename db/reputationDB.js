// Average rating a person has received, as a helper on requests and as an
// offerer on trips. Used to show trust signals next to names.
import { getDB } from "./connection.js";

export async function getReputation(userIds) {
  const unique = [...new Map(userIds.map((id) => [String(id), id])).values()];
  if (unique.length === 0) return {};
  const db = getDB();
  const [asHelper, asOfferer] = await Promise.all([
    db
      .collection("helpRequests")
      .aggregate([
        {
          $match: {
            $or: [
              { "helper._id": { $in: unique }, rating: { $ne: null } },
              { "pastRatings.helperId": { $in: unique } },
            ],
          },
        },
        {
          $project: {
            ratings: {
              $concatArrays: [
                { $ifNull: ["$pastRatings", []] },
                {
                  $cond: [
                    "$rating",
                    [{ helperId: "$helper._id", stars: "$rating.stars" }],
                    [],
                  ],
                },
              ],
            },
          },
        },
        { $unwind: "$ratings" },
        { $match: { "ratings.helperId": { $in: unique } } },
        {
          $group: {
            _id: "$ratings.helperId",
            total: { $sum: "$ratings.stars" },
            count: { $sum: 1 },
          },
        },
      ])
      .toArray(),
    db
      .collection("helpOffers")
      .aggregate([
        {
          $match: {
            "offerer._id": { $in: unique },
            "feedback.0": { $exists: true },
          },
        },
        { $unwind: "$feedback" },
        {
          $group: {
            _id: "$offerer._id",
            total: { $sum: "$feedback.stars" },
            count: { $sum: 1 },
          },
        },
      ])
      .toArray(),
  ]);

  const sums = {};
  for (const row of [...asHelper, ...asOfferer]) {
    const key = String(row._id);
    sums[key] = sums[key] || { total: 0, count: 0 };
    sums[key].total += row.total;
    sums[key].count += row.count;
  }
  const result = {};
  for (const [key, { total, count }] of Object.entries(sums)) {
    result[key] = { stars: Math.round((total / count) * 10) / 10, count };
  }
  return result;
}

// Adds `reputation` to the person stored under `field` on each item.
export async function attachReputation(items, field) {
  const reputation = await getReputation(items.map((item) => item[field]._id));
  return items.map((item) => ({
    ...item,
    [field]: {
      ...item[field],
      reputation: reputation[String(item[field]._id)] || null,
    },
  }));
}
