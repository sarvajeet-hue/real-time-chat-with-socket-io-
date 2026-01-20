import express from "express";
import http from "http";
import cors from "cors";
import mongoose from "mongoose";
import { PORT, MONGODB_URI, FRONTEND_ORIGIN } from "./config.js";
import { initSocket } from "./socket.js";
import chatRoutes from "./routes/chatRoutes.js";

async function start() {
  await mongoose.connect('mongodb+srv://krishnasingh296855925_db_user:kHvKvdfKVEKdPek7@cluster0.8jsu6n4.mongodb.net/');
  console.log("MongoDB connected");

  const app = express();

  app.use(
    cors({
      origin: FRONTEND_ORIGIN,
      credentials: true,
    })
  );
  app.use(express.json());

  app.get("/", (req, res) => {
    res.send("Chat backend is running");
  });

  app.use("/chat", chatRoutes);

  const server = http.createServer(app);

  initSocket(server, FRONTEND_ORIGIN);

  server.listen(PORT, () => {
    console.log(`Server listening on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start server", err);
  process.exit(1);
});


