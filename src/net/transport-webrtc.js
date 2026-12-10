import { RoomSocket } from './room-socket.js';
import { reportRoomSocketClose, watchRoomSocket } from './room-health.js';
import { roomSocketEndpoint } from './room-endpoint.js';
import { NET } from './net.js';
import { VERSION } from '../build.js';

const timeout = 15000;
const directTimeout = 7000;
const frameLength = 4096;
const maxMessage = 512 * 1024;
const queueLimit = 4 * 1024 * 1024;
const labels = ['reliable', 'updates', 'voice'];

export function createWebRtcTransport() {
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
    if (current.socket.readyState < WebSocket.CLOSING) {
      current.socket.close(reason === 'outage' ? 4001 : 1000);
    }
    for (const peer of current.peers.values()) {
      clearTimeout(peer.timer);
      peer.connection.close();
    }
    current.peers.clear();
    if (!current.ready) current.reject(reason instanceof Error ? reason : new Error(reason || 'lost'));
    else if (reason) onClose(reason);
  }

  function drop(current, peer) {
    if (session !== current || current.peers.get(peer.id) !== peer) return;
    current.peers.delete(peer.id);
    clearTimeout(peer.timer);
    peer.connection.close();
    if (!current.hosting) stop(current, current.ready ? 'outage' : 'lost');
    else if (peer.open) onPeer(peer.id, false);
  }

  function signal(current, id, payload) {
    if (session === current && current.socket.readyState === WebSocket.OPEN) {
      current.socket.send(JSON.stringify({ to: id, ...payload }));
    }
  }

  function requestRelay(current, peer) {
    if (session !== current || current.peers.get(peer.id) !== peer || peer.relay || peer.requestingRelay) return;
    if (current.socket.readyState !== WebSocket.OPEN) {
      drop(current, peer);
      return;
    }
    peer.requestingRelay = true;
    clearTimeout(peer.timer);
    peer.timer = setTimeout(() => drop(current, peer), directTimeout);
    signal(current, peer.id, { type: 'relay' });
  }

  function useRelay(current, peer) {
    if (peer.relay) return;
    peer.relay = true;
    clearTimeout(peer.timer);
    peer.connection.close();
    if (peer.open) return;
    peer.open = true;
    if (current.hosting) onPeer(peer.id, true);
    else complete(current);
  }

  function addChannel(current, peer, channel) {
    const label = channel.label;
    if (!labels.includes(label) || peer.channels.has(label)) {
      channel.close();
      return;
    }
    peer.channels.set(label, channel);
    let parts = [];
    let length = 0;
    channel.onmessage = ({ data }) => {
      if (typeof data !== 'string' || !data.length || session !== current || peer.relay) return;
      const tag = data[0];
      const body = data.slice(1);
      if (tag === '.') {
        onMessage(peer.id, body);
        return;
      }
      if (label !== 'reliable' || (tag !== '+' && tag !== '!')) return;
      length += body.length;
      if (length > maxMessage) {
        drop(current, peer);
        return;
      }
      parts.push(body);
      if (tag === '!') {
        const message = parts.join('');
        parts = [];
        length = 0;
        onMessage(peer.id, message);
      }
    };
    channel.onopen = () => {
      if (peer.open || !labels.every(name => peer.channels.get(name)?.readyState === 'open')) return;
      peer.open = true;
      clearTimeout(peer.timer);
      if (current.hosting) onPeer(peer.id, true);
      else complete(current);
    };
    channel.onclose = () => requestRelay(current, peer);
  }

  function addPeer(current, id) {
    const connection = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.cloudflare.com:3478' }],
    });
    const peer = { id, connection, channels: new Map(), ice: [], work: Promise.resolve() };
    current.peers.set(id, peer);
    peer.timer = setTimeout(() => requestRelay(current, peer), directTimeout);
    connection.onicecandidate = ({ candidate }) => {
      if (candidate) signal(current, id, { candidate: candidate.toJSON() });
    };
    connection.onconnectionstatechange = () => {
      if (['failed', 'closed'].includes(connection.connectionState)) requestRelay(current, peer);
    };
    connection.ondatachannel = ({ channel }) => addChannel(current, peer, channel);
    return peer;
  }

  function complete(current) {
    if (session !== current || current.ready) return;
    current.ready = true;
    clearTimeout(current.timer);
    const { code, selfId, hostId } = current;
    current.resolve({ code, selfId, hostId });
  }

  async function handle(current, message) {
    switch (message.type) {
      case 'denied': {
        const error = Object.assign(new Error(message.error), {
          hostProto: message.hostProto, hostVer: message.hostVer, myProto: NET.PROTO,
        });
        stop(current, error);
        return;
      }
      case 'ready':
        Object.assign(current, { selfId: message.selfId, hostId: message.hostId });
        current.stopWatching = watchRoomSocket(current.socket, () => current.socket.interrupt());
        if (current.hosting) complete(current);
        else addPeer(current, current.hostId);
        return;
      case 'closed':
        stop(current, message.reason === 'outage' ? 'outage' : 'host');
        return;
      case 'relay': {
        const peer = current.peers.get(message.from);
        if (peer) useRelay(current, peer);
        return;
      }
      case 'relay-denied': {
        const peer = current.peers.get(message.from);
        if (peer && !peer.open) drop(current, peer);
        return;
      }
      case 'game': {
        const peer = current.peers.get(message.from);
        if (peer?.relay && typeof message.data === 'string') onMessage(peer.id, message.data);
        return;
      }
      case 'left': {
        const peer = current.peers.get(message.id);
        if (peer) drop(current, peer);
        return;
      }
      case 'peer': {
        if (!current.hosting || current.peers.has(message.id)) return;
        const peer = addPeer(current, message.id);
        const pc = peer.connection;
        addChannel(current, peer, pc.createDataChannel('reliable'));
        for (const name of labels.slice(1)) {
          addChannel(current, peer, pc.createDataChannel(name, { ordered: false, maxRetransmits: 0 }));
        }
        try {
          await pc.setLocalDescription(await pc.createOffer());
          signal(current, peer.id, { description: pc.localDescription.toJSON() });
        } catch {
          requestRelay(current, peer);
        }
        return;
      }
      case 'signal': {
        const peer = current.peers.get(message.from);
        if (!peer || peer.relay) return;
        const pc = peer.connection;
        peer.work = peer.work.then(async () => {
          if (message.description) {
            await pc.setRemoteDescription(message.description);
            for (const candidate of peer.ice.splice(0)) await pc.addIceCandidate(candidate);
            if (message.description.type === 'offer') {
              await pc.setLocalDescription(await pc.createAnswer());
              signal(current, peer.id, { description: pc.localDescription.toJSON() });
            }
          } else if (pc.remoteDescription) {
            await pc.addIceCandidate(message.candidate);
          } else if (peer.ice.length < 64) {
            peer.ice.push(message.candidate);
          }
        }).catch(() => requestRelay(current, peer));
      }
    }
  }

  function connect(hosting, code, { max = 6, key = '' } = {}) {
    if (session) stop(session);
    const url = roomSocketEndpoint(code);
    url.search = new URLSearchParams({
      role: hosting ? 'host' : 'guest', proto: NET.PROTO, version: VERSION, max, key: key || '', fallback: '1',
    });
    if (hosting) url.searchParams.set('hostToken', hostToken);
    return new Promise((resolve, reject) => {
      const socket = new RoomSocket(url);
      const current = { socket, hosting, code, resolve, reject, peers: new Map() };
      session = current;
      current.timer = setTimeout(() => stop(current, 'timeout'), timeout);
      socket.onmessage = ({ data }) => {
        if (session === current && data !== 'pong') {
          handle(current, JSON.parse(data)).catch(() => stop(current, 'lost'));
        }
      };
      socket.onclose = event => {
        if (session !== current) return;
        reportRoomSocketClose('webrtc', hosting ? 'host' : 'guest', event);
        stop(current, current.ready && event.code !== 1000 ? 'outage' : 'lost');
      };
    });
  }

  return {
    kind: 'webrtc',
    async available() { return typeof RTCPeerConnection === 'function'; },
    async createRoom(options = {}) {
      for (let attempt = 0; attempt < 8; attempt++) {
        const code = options.code || String(100000 + crypto.getRandomValues(new Uint32Array(1))[0] % 900000);
        try { return await connect(true, code, options); }
        catch (error) {
          if (error.message !== 'busy' || options.code) throw error;
        }
      }
      throw new Error('busy');
    },
    joinRoom(code, options) {
      if (!/^\d{6}$/.test(code)) throw new Error('nocode');
      return connect(false, code, options);
    },
    send(id, message, reliable, lane) {
      if (!session) return;
      const peers = id === '*' ? session.peers.values() : [session.peers.get(id)];
      for (const peer of peers) {
        if (!peer || (!peer.open && !reliable)) continue;
        if (peer.relay) {
          const { socket } = session;
          if (socket.readyState !== WebSocket.OPEN || (!reliable && socket.bufferedAmount > 65536)) continue;
          const packet = JSON.stringify({ type: 'game', to: peer.id, data: message, reliable: !!reliable });
          if (packet.length > 1024 * 1024 || socket.bufferedAmount + 3 * packet.length > queueLimit) {
            if (reliable) stop(session, 'outage');
            continue;
          }
          socket.send(packet);
          continue;
        }
        const long = message.length > frameLength;
        const label = reliable || long ? 'reliable' : lane === 'voice' ? 'voice' : 'updates';
        const channel = peer.channels.get(label);
        if (channel?.readyState !== 'open') continue;
        if (label !== 'reliable' && channel.bufferedAmount > 65536) continue;
        if (message.length > maxMessage || channel.bufferedAmount + 3 * message.length > queueLimit) {
          drop(session, peer);
          continue;
        }
        try {
          if (!long) channel.send('.' + message);
          else for (let offset = 0; offset < message.length;) {
            let end = Math.min(offset + frameLength, message.length);
            const char = message.charCodeAt(end - 1);
            if (end < message.length && char >= 0xd800 && char <= 0xdbff) end--;
            channel.send((end === message.length ? '!' : '+') + message.slice(offset, end));
            offset = end;
          }
        } catch {
          drop(session, peer);
        }
      }
    },
    pending(id) {
      const peer = session?.peers.get(id);
      return peer?.relay ? session.socket.bufferedAmount : peer?.channels.get('reliable')?.bufferedAmount ?? 0;
    },
    onMessage(callback) { onMessage = callback; },
    onPeer(callback) { onPeer = callback; },
    onClose(callback) { onClose = callback; },
    leave() { if (session) stop(session); },
    myName: () => null,
    invite: null,
  };
}
