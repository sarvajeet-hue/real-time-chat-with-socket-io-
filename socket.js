import { Server } from "socket.io";
import { authSocketMiddleware } from "./middlewares/authSocket.js";
import { Message } from "./models/Message.js";

function buildDmRoomId(userA, userB) {
  const [a, b] = [userA, userB].sort();
  return `dm:${a}:${b}`;
}

export function initSocket(httpServer, frontendOrigin) {
  const io = new Server(httpServer, {
    cors: {
      origin: "*", // Allow all origins for testing (change to specific origin in production)
      methods: ["GET", "POST"],
      credentials: true,
    },
  });

  io.use(authSocketMiddleware);

  io.on("connection", (socket) => {
    const user = socket.user;
    console.log("Socket connected:", user?._id);

    socket.on("join_global", () => {
      socket.join("global");
    });

    socket.on("join_dm", ({ peerId }) => {
      if (!peerId) return;
      const roomId = buildDmRoomId(user._id, peerId);
      socket.join(roomId);
    });

    socket.on("send_message", async (payload, callback) => {
      try {
        const { type, roomId, text, peerId } = payload || {};

        if (!text || !type) return;

        let finalRoomId = roomId;
        let receiverId = null;

        if (type === "global") {
          finalRoomId = "global";
        } else if (type === "dm") {
          if (!peerId) return;
          finalRoomId = buildDmRoomId(user._id, peerId);
          receiverId = peerId;
        }

        const doc = await Message.create({
          roomId: finalRoomId,
          type,
          senderId: user._id,
          receiverId,
          text,
        });

        const message = {
          _id: doc._id,
          roomId: doc.roomId,
          type: doc.type,
          senderId: doc.senderId,
          receiverId: doc.receiverId,
          text: doc.text,
          createdAt: doc.createdAt,
        };

        io.to(finalRoomId).emit("message", message);

        if (callback) callback({ ok: true, message });
      } catch (err) {
        console.error("send_message error", err);
        if (callback) callback({ ok: false, error: "Failed to send message" });
      }
    });

    socket.on("disconnect", () => {
      console.log("Socket disconnected:", user?._id);
    });
  });

  return io;
}


