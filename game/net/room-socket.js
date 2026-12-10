const retryWindow = 42000;
const attemptTimeout = 5000;
const retryDelay = 1000;
const outgoingLimit = 1024 * 1024;

export class RoomSocket extends EventTarget {
  constructor(url) {
    super();
    this.url = new URL(url);
    this.url.searchParams.set('socketToken', crypto.randomUUID());
    this.outgoing = [];
    this.queuedBytes = 0;
    this.connect(false);
  }

  get readyState() {
    if (this.ended) return WebSocket.CLOSED;
    return this.reconnecting ? WebSocket.OPEN : this.socket.readyState;
  }

  get bufferedAmount() {
    return this.queuedBytes + (this.socket?.bufferedAmount || 0);
  }

  connect(resume) {
    const url = new URL(this.url);
    if (resume) url.searchParams.set('resume', '1');
    const socket = new WebSocket(url);
    this.socket = socket;
    clearTimeout(this.timer);
    if (resume) this.timer = setTimeout(() => {
      if (socket !== this.socket || !this.reconnecting) return;
      socket.onclose = null;
      socket.close(4001);
      this.retry();
    }, attemptTimeout);
    socket.onmessage = event => {
      if (socket !== this.socket || this.ended) return;
      const data = event.data;
      let message;
      if ((this.reconnecting || !this.id) && typeof data === 'string' && data !== 'pong') {
        try { message = JSON.parse(data); } catch {}
      }
      if (message?.type === 'ready' && !resume) {
        this.id = message.selfId;
        this.canResume = message.resumable === true;
      }
      if (this.reconnecting) {
        if (message?.type === 'denied') {
          this.finish(4001);
          return;
        }
        if (message?.type !== 'resumed' || message.selfId !== this.id) return;
        clearTimeout(this.timer);
        this.reconnecting = false;
        for (const packet of this.outgoing) socket.send(packet);
        this.outgoing = [];
        this.queuedBytes = 0;
        // Let the health monitor count the resume response as activity.
        this.dispatchEvent(new Event('message'));
        return;
      }
      this.dispatchEvent(new Event('message'));
      this.onmessage?.(event);
    };
    socket.onclose = event => {
      if (socket !== this.socket || this.ended) return;
      if (!this.canResume || event.code === 1000) this.finish(event.code);
      else if (this.reconnecting) this.retry();
      else this.interrupt();
    };
  }

  interrupt() {
    if (this.ended || this.reconnecting) return;
    if (!this.canResume) {
      this.finish(4001);
      return;
    }
    this.reconnecting = true;
    this.deadline = performance.now() + retryWindow;
    this.socket.close(4001);
    this.connect(true);
  }

  retry() {
    clearTimeout(this.timer);
    if (performance.now() >= this.deadline) {
      this.finish(4001);
      return;
    }
    this.timer = setTimeout(() => this.connect(true), retryDelay);
  }

  send(data) {
    if (this.ended) return;
    if (!this.reconnecting) {
      if (this.socket.readyState === WebSocket.OPEN) this.socket.send(data);
      return;
    }
    if (data === 'ping') return;
    let packet;
    try { packet = JSON.parse(data); } catch { return; }
    if (packet.type === 'game' && !packet.reliable) return;
    const size = 3 * data.length;
    if (this.queuedBytes + size > outgoingLimit) {
      this.finish(4001);
      return;
    }
    this.queuedBytes += size;
    this.outgoing.push(data);
  }

  finish(code) {
    if (this.ended) return;
    this.close(code);
    this.onclose?.(new CloseEvent('close', { code }));
  }

  close(code = 1000) {
    if (this.ended) return;
    this.ended = true;
    clearTimeout(this.timer);
    this.outgoing = [];
    this.queuedBytes = 0;
    if (this.socket.readyState < WebSocket.CLOSING) this.socket.close(code === 1000 ? 1000 : 4001);
  }
}
