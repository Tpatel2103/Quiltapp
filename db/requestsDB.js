// helpRequests collection — owned by Heta Vimaleshkumar Patel
import { ObjectId } from "mongodb";
import { getDB } from "./connection.js";
import { PAGE_SIZE } from "../utils/constants.js";
import { escapeRegex } from "../utils/query.js";

const requests = () => getDB().collection("helpRequests");
const toObjectId = (id) => (ObjectId.isValid(id) ? new ObjectId(id) : null);

// Prior helpers' ratings are for reputation only, never part of a new assignment.
const REQUEST_PROJECTION = { pastRatings: 0 };
const PUBLIC_PROJECTION = { ...REQUEST_PROJECTION, contactNote: 0, rating: 0 };
const AFTER_UPDATE = {
  returnDocument: "after",
  projection: REQUEST_PROJECTION,
};

const SORTS = {
  urgency: { urgencyRank: -1, neededBy: 1 },
  neededBy: { neededBy: 1 },
  newest: { createdAt: -1 },
};

export async function listOpenRequests({ search, category, area, sort, page }) {
  const filter = { status: "open" };
  if (category) filter.category = category;
  if (area) filter.area = area;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), "i");
    filter.$or = [{ title: pattern }, { description: pattern }];
  }

  const [items, total] = await Promise.all([
    requests()
      .find(filter, { projection: PUBLIC_PROJECTION })
      .sort(SORTS[sort] || SORTS.urgency)
      .skip((page - 1) * PAGE_SIZE)
      .limit(PAGE_SIZE)
      .toArray(),
    requests().countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / PAGE_SIZE)),
  };
}

export async function listRequestsByRequester(userId, statuses) {
  return requests()
    .find({ "requester._id": userId, status: { $in: statuses } })
    .project(REQUEST_PROJECTION)
    .sort({ updatedAt: -1 })
    .limit(200)
    .toArray();
}

export async function listRequestsByHelper(userId) {
  return requests()
    .find({ "helper._id": userId })
    .project(REQUEST_PROJECTION)
    .sort({ updatedAt: -1 })
    .limit(200)
    .toArray();
}

export async function getRequestById(id) {
  const _id = toObjectId(id);
  return _id
    ? requests().findOne({ _id }, { projection: REQUEST_PROJECTION })
    : null;
}

export async function createRequest(data, user) {
  const now = new Date();
  const doc = {
    ...data,
    status: "open",
    requester: { _id: user._id, displayName: user.displayName },
    helper: null,
    rating: null,
    createdAt: now,
    updatedAt: now,
  };
  const result = await requests().insertOne(doc);
  return { _id: result.insertedId, ...doc };
}

export async function updateRequest(id, data) {
  return requests().findOneAndUpdate(
    { _id: toObjectId(id) },
    { $set: { ...data, updatedAt: new Date() } },
    AFTER_UPDATE,
  );
}

export async function deleteRequest(id) {
  const result = await requests().deleteOne({ _id: toObjectId(id) });
  return result.deletedCount === 1;
}

// Atomic: only succeeds while the request is still open and has no helper,
// so two people can't both claim the same request.
export async function assignHelper(id, user) {
  return requests().findOneAndUpdate(
    {
      _id: toObjectId(id),
      status: "open",
      helper: null,
      "requester._id": { $ne: user._id },
    },
    {
      $set: {
        helper: { _id: user._id, displayName: user.displayName },
        // Older open requests may still carry a previous helper's rating.
        rating: null,
        status: "in progress",
        helpedAt: new Date(),
        updatedAt: new Date(),
      },
    },
    AFTER_UPDATE,
  );
}

export async function updateStatus(request, status) {
  const { _id, helper, rating } = request;
  const update = { $set: { status, updatedAt: new Date() } };
  if (status === "open") {
    if (helper && rating) {
      update.$push = { pastRatings: { ...rating, helperId: helper._id } };
    }
    update.$set.helper = null;
    update.$set.rating = null;
    update.$unset = { helpedAt: "" };
  }
  // Only archive the assignment we read. A concurrent rating or reopen must win.
  return requests().findOneAndUpdate(
    {
      _id,
      status: request.status,
      "helper._id": helper?._id ?? null,
      rating: rating ?? null,
    },
    update,
    AFTER_UPDATE,
  );
}

export async function addRating(id, helperId, rating) {
  return requests().findOneAndUpdate(
    {
      _id: toObjectId(id),
      status: "completed",
      "helper._id": helperId,
      rating: null,
    },
    { $set: { rating, updatedAt: new Date() } },
    AFTER_UPDATE,
  );
}
