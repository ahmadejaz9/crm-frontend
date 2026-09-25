import io from 'socket.io-client';

const ENDPOINT = process.env.REACT_APP_API_URL || "http://localhost:5000";
export const socket = io(ENDPOINT);

export const setupSocket = (user) => {
  if (user) {
    socket.emit("setup", user);
  }
};

export default socket;
