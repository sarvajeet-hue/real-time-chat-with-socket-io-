import express from "express";
import jwt from "jsonwebtoken";
import { Message } from "../models/Message.js";
import { JWT_SECRET } from "../config.js";

const router = express.Router();

function authHttp(req, res, next) {
  try {
    const authHeader = req.headers.authorization || "";
    const token = authHeader.replace("Bearer ", "");

    if (!token) {
      return res.status(401).json({ message: "No token" });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    req.user = payload;

    return next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid token" });
  }
}

function buildDmRoomId(userA, userB) {
  const [a, b] = [userA, userB].sort();
  return `dm:${a}:${b}`;
}

router.get("/global/messages", authHttp, async (req, res) => {
  const page = parseInt(req.query.page || "1", 10);
  const limit = parseInt(req.query.limit || "50", 10);
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Message.find({ roomId: "global" })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments({ roomId: "global" }),
  ]);

  return res.json({ records, total });
});

router.get("/dm/messages", authHttp, async (req, res) => {
  const { peerId } = req.query;

  if (!peerId) {
    return res.status(400).json({ message: "peerId is required" });
  }

  const roomId = buildDmRoomId(req.user._id, peerId);
  const page = parseInt(req.query.page || "1", 10);
  const limit = parseInt(req.query.limit || "50", 10);
  const skip = (page - 1) * limit;

  const [records, total] = await Promise.all([
    Message.find({ roomId })
      .sort({ createdAt: 1 })
      .skip(skip)
      .limit(limit),
    Message.countDocuments({ roomId }),
  ]);

  return res.json({ records, total });
});

export default router;


