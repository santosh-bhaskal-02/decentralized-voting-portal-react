import { io, Socket } from 'socket.io-client';

// Extract the base domain URL from VITE_API_URL (e.g., http://localhost:3000)
const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000/api';
const socketUrl = apiUrl.replace('/api', '');

export const socket: Socket = io(socketUrl, {
  autoConnect: true,
  transports: ['websocket'],
});

export const SOCKET_EVENTS = {
  CONNECT: 'connect',
  DISCONNECT: 'disconnect',
  VOTE_CAST: 'voteCast',
  RESULTS_UPDATED: 'resultsUpdated',
} as const;
