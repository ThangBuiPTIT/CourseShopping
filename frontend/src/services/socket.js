import { io } from "socket.io-client";

let socket = null;

const resolveSocketUrl = () => {
  const fromEnv = import.meta.env.VITE_SOCKET_URL;
  if (fromEnv && String(fromEnv).trim()) {
    return String(fromEnv).trim().replace(/\/$/, "");
  }

  if (import.meta.env.DEV) {
    return "http://localhost:5000";
  }

  const protocol = window.location.protocol;
  const hostname = window.location.hostname || "localhost";
  return `${protocol}//${hostname}:5000`;
};

export const connectSocket = (token, options = {}) => {
  if (socket?.connected) return socket;

  socket = io(resolveSocketUrl(), {
    transports: ["websocket"],
    reconnection: true,
    auth: {
      token,
    },
    ...options,
  });

  return socket;
};

export const getSocket = () => socket;

export const disconnectSocket = () => {
  if (socket) {
    socket.disconnect();
    socket = null;
  }
};
