// /api/activity: new activity since the user last opened each page
import express from "express";
import requireAuth from "../middleware/requireAuth.js";
import { getActivity } from "../db/activityDB.js";

const router = express.Router();

function parseSince(value) {
  const date = new Date(String(value || ""));
  return Number.isNaN(date.getTime()) ? new Date() : date;
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    res.json(
      await getActivity(req.user._id, {
        requestsSince: parseSince(req.query.requestsSince),
        offersSince: parseSince(req.query.offersSince),
        claimedSince: parseSince(req.query.claimedSince),
      }),
    );
  } catch (err) {
    next(err);
  }
});

export default router;
