import mongoose from "mongoose";

const MessageSchema = new mongoose.Schema(
  {
    roomId: { type: String, required: true }, // 'global' or 'dm:userA:userB'
    type: {
      type: String,
      enum: ["global", "dm"],
      required: true,
    },
    senderId: { type: String, required: true },
    receiverId: { type: String }, // for DMs
    text: { type: String, required: true },
  },
  {
    timestamps: { createdAt: "createdAt", updatedAt: "updatedAt" },
  }
);

export const Message = mongoose.model("Message", MessageSchema);


