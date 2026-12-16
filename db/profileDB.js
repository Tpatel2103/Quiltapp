// Profile stats and display-name changes for the logged-in user.
import { getDB } from "./connection.js";
import { getReputation } from "./reputationDB.js";

export async function getProfileStats(userId) {
  const db = getDB();
  const requests = db.collection("helpRequests");
  const offers = db.collection("helpOffers");
  const [requestsPosted, peopleHelped, offersShared, spotsClaimed, reputation] =
    await Promise.all([
      requests.countDocuments({ "requester._id": userId }),
      requests.countDocuments({ "helper._id": userId }),
      offers.countDocuments({ "offerer._id": userId }),
      offers.countDocuments({ "claims.userId": userId }),
      getReputation([userId]),
    ]);
  return {
    requestsPosted,
    peopleHelped,
    offersShared,
    spotsClaimed,
    reputation: reputation[String(userId)] || null,
  };
}

// Names are stored on each post, so update every copy as well.
export async function renameEverywhere(userId, displayName) {
  const db = getDB();
  const requests = db.collection("helpRequests");
  const offers = db.collection("helpOffers");
  await Promise.all([
    db
      .collection("users")
      .updateOne({ _id: userId }, { $set: { displayName } }),
    requests.updateMany(
      { "requester._id": userId },
      { $set: { "requester.displayName": displayName } },
    ),
    requests.updateMany(
      { "helper._id": userId },
      { $set: { "helper.displayName": displayName } },
    ),
    offers.updateMany(
      { "offerer._id": userId },
      { $set: { "offerer.displayName": displayName } },
    ),
    offers.updateMany(
      { "claims.userId": userId },
      { $set: { "claims.$[c].displayName": displayName } },
      { arrayFilters: [{ "c.userId": userId }] },
    ),
    offers.updateMany(
      { "feedback.userId": userId },
      { $set: { "feedback.$[f].displayName": displayName } },
      { arrayFilters: [{ "f.userId": userId }] },
    ),
  ]);
}
