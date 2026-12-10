const interval = 10000;
const missedProbeLimit = 3;

export function watchRoomSocket(socket, onTimeout) {
  let missed = 0;
  let lastTick = performance.now();

  // Regular game and signaling messages show the socket is alive too.
  const received = () => { missed = 0; };
  socket.addEventListener('message', received);

  const timer = setInterval(() => {
    const now = performance.now();
    // A throttled or suspended tab may run this timer before queued messages.
    if (now - lastTick > interval * 1.5) missed = 0;
    lastTick = now;
    if (socket.readyState !== WebSocket.OPEN || socket.reconnecting) return;
    if (missed >= missedProbeLimit) {
      onTimeout();
      return;
    }
    missed++;
    socket.send('ping');
  }, interval);

  return () => {
    clearInterval(timer);
    socket.removeEventListener('message', received);
  };
}

export function reportRoomSocketClose(mode, role, event) {
  if (event.code === 1000) return;
  console.warn('[One More Lawn] Room connection closed', { mode, role, code: event.code });
}
