import { SocketClient } from '../lib/socket';

// Manage shared SocketClient instances per sessionId
const clients = new Map();

function createClient(sessionId) {
  const subs = new Set();

  // Dispatch function to all subscribers
  const dispatch = (data) => {
    subs.forEach((cb) => {
      try {
        cb(data);
      } catch (e) {
        console.warn('socketStore subscriber error', e);
      }
    });
  };

  const client = new SocketClient(sessionId, (data) => dispatch(data));
  client.connect();

  const obj = {
    client,
    subs,
    dispatch
  };

  clients.set(sessionId, obj);
  return obj;
}

export function subscribeToSession(sessionId, cb) {
  if (!sessionId) return () => {};
  let entry = clients.get(sessionId);
  if (!entry) entry = createClient(sessionId);

  entry.subs.add(cb);

  return () => {
    entry.subs.delete(cb);
    // If no subscribers remain, close the socket after a short delay
    if (entry.subs.size === 0) {
      setTimeout(() => {
        const cur = clients.get(sessionId);
        if (cur && cur.subs.size === 0) {
          try { cur.client.disconnect(); } catch (e) {}
          clients.delete(sessionId);
        }
      }, 2000);
    }
  };
}

export function getActiveSessions() {
  return Array.from(clients.keys());
}

export default { subscribeToSession, getActiveSessions };
