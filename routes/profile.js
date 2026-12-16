// /api/profile: the logged-in user's profile and stats
import express from "express";
import requireAuth from "../middleware/requireAuth.js";
import { getProfileStats, renameEverywhere } from "../db/profileDB.js";
import { cleanText } from "../utils/query.js";

const router = express.Router();

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const stats = await getProfileStats(req.user._id);
    res.json({
      user: {
        _id: req.user._id,
        username: req.user.username,
        displayName: req.user.displayName,
        createdAt: req.user.createdAt,
      },
      stats,
    });
  } catch (err) {
    next(err);
  }
});

router.patch("/", requireAuth, async (req, res, next) => {
  try {
    const displayName = cleanText(req.body.displayName, 50);
    if (!displayName) {
      return res
        .status(400)
        .json({ error: "Enter a display name of up to 50 characters." });
    }
    await renameEverywhere(req.user._id, displayName);
    res.json({
      user: { _id: req.user._id, username: req.user.username, displayName },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
