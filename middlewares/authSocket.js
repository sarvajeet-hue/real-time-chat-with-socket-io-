import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../config.js";

export function authSocketMiddleware(socket, next) {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.query?.token ||
      socket.handshake.headers?.authorization?.replace("Bearer ", "");

    if (!token) {
      // Allow connection without token for testing (remove in production)
      socket.user = { _id: "test_user", first_name: "Test", last_name: "User" };
      return next();
    }

    const payload = jwt.verify(token, JWT_SECRET);

    socket.user = {
      _id: payload._id,
      first_name: payload.first_name,
      last_name: payload.last_name,
    };

    return next();
  } catch (err) {
    // Allow connection with invalid token for testing (remove in production)
    socket.user = { _id: "test_user", first_name: "Test", last_name: "User" };
    return next();
  }
}


