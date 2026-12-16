// Counts of things that happened since the user last looked, for the
// notification badges in the navigation bar.
import { getDB } from "./connection.js";

export async function getActivity(
  userId,
  { requestsSince, offersSince, claimedSince },
) {
  const db = getDB();
  const requests = db.collection("helpRequests");
  const offers = db.collection("helpOffers");
  const [newHelpers, newThanks, newClaims, newFeedback, tripsDone] =
    await Promise.all([
      requests.countDocuments({
        "requester._id": userId,
        helpedAt: { $gt: requestsSince },
      }),
      requests.countDocuments({
        "helper._id": userId,
        "rating.createdAt": { $gt: requestsSince },
      }),
      offers.countDocuments({
        "offerer._id": userId,
        claims: { $elemMatch: { claimedAt: { $gt: offersSince } } },
      }),
      offers.countDocuments({
        "offerer._id": userId,
        feedback: { $elemMatch: { createdAt: { $gt: offersSince } } },
      }),
      offers.countDocuments({
        "claims.userId": userId,
        status: "completed",
        updatedAt: { $gt: claimedSince },
      }),
    ]);
  return {
    myRequests: newHelpers + newThanks,
    myOffers: newClaims + newFeedback,
    claimed: tripsDone,
  };
}
