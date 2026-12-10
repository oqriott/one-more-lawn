import { RoomSocket } from './room-socket.js';
import { reportRoomSocketClose, watchRoomSocket } from './room-health.js';
import { roomSocketEndpoint } from './room-endpoint.js';
import { NET } from './net.js';
import { VERSION } from '../build.js';

const timeout = 10000;
const queueLimit = 4 * 1024 * 1024;

export function createWsTransport() {
  const hostToken = crypto.randomUUID();
  let session;
  let onMessage = () => {};
  let onPeer = () => {};
  let onClose = () => {};

  function stop(current, reason) {
    if (session !== current) return;
    session = null;
    clearTimeout(current.timer);
    current.stopWatching?.();
    const code = reason === 'outage' ? 4001 : 1000;
    if (current.socket.readyState < WebSocket.CLOSING) current.socket.close(code);
    if (!current.ready) {
      current.reject(reason instanceof Error ? reason : new Error(reason || 'lost'));
    } else if (reason) {
      onClose(reason);
    }
  }

  function connect(hosting, code, { max = 6, key = '' } = {}) {
    if (session) stop(session);
    const url = roomSocketEndpoint(code);
    url.search = new URLSearchParams({
      transport: 'ws', role: hosting ? 'host' : 'guest',
      proto: NET.PROTO, version: VERSION, max, key: key || '',
    });
    if (hosting) url.searchParams.set('hostToken', hostToken);
    return new Promise((resolve, reject) => {
      const socket = new RoomSocket(url);
      const current = { socket, reject, ready: false };
      session = current;
      current.timer = setTimeout(() => stop(current, 'timeout'), timeout);
      socket.onclose = event => {
        if (session !== current) return;
        reportRoomSocketClose('ws', hosting ? 'host' : 'guest', event);
        stop(current, current.ready && event.code !== 1000 ? 'outage' : 'lost');
      };
      socket.onmessage = ({ data }) => {
        if (session !== current) return;
        if (data === 'pong') return;
        const message = JSON.parse(data);
        switch (message.type) {
          case 'ready':
            current.ready = true;
            clearTimeout(current.timer);
            current.stopWatching = watchRoomSocket(socket, () => socket.interrupt());
            resolve({ code, selfId: message.selfId, hostId: message.hostId });
            break;
          case 'denied':
            stop(current, Object.assign(new Error(message.error), {
              hostProto: message.hostProto, hostVer: message.hostVer, myProto: NET.PROTO,
            }));
            break;
          case 'game':
            onMessage(message.from, message.data);
            break;
          case 'peer':
            onPeer(message.id, true);
            break;
          case 'left':
            onPeer(message.id, false);
            break;
          case 'closed':
            stop(current, message.reason === 'outage' ? 'outage' : 'host');
            break;
        }
      };
    });
  }

  return {
    kind: 'ws',
    async available() { return typeof WebSocket === 'function'; },
    async createRoom(options = {}) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const code = options.code || String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
        try {
          return await connect(true, code, options);
        } catch (error) {
          if (error.message !== 'busy' || options.code) throw error;
        }
      }
      throw new Error('busy');
    },
    joinRoom(code, options) {
      if (!/^\d{6}$/.test(code)) throw new Error('nocode');
      return connect(false, code, options);
    },
    send(to, data, reliable) {
      const current = session;
      if (!current || current.socket.readyState !== WebSocket.OPEN) return;
      const { socket } = current;
      if (!reliable && socket.bufferedAmount > 65536) return;
      const packet = JSON.stringify({ type: 'game', to, data, reliable: !!reliable });
      if (packet.length > 1024 * 1024 || socket.bufferedAmount + 3 * packet.length > queueLimit) {
        if (reliable) stop(current, 'outage');
        return;
      }
      socket.send(packet);
    },
    pending() { return session?.socket.bufferedAmount ?? 0; },
    onMessage(callback) { onMessage = callback; },
    onPeer(callback) { onPeer = callback; },
    onClose(callback) { onClose = callback; },
    leave() { if (session) stop(session); },
    myName: () => null,
    invite: null,
  };
}
