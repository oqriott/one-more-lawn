const pagesHost = 'oml.zaddy.space';
const workerOrigin = 'https://one-more-lawn-web.tinkles.workers.dev';

export function roomEndpoint(code) {
  const origin = location.hostname === pagesHost ? workerOrigin : location.origin;
  return new URL('/signal/' + code, origin);
}

export function roomSocketEndpoint(code) {
  const url = roomEndpoint(code);
  url.protocol = url.protocol === 'https:' ? 'wss:' : 'ws:';
  return url;
}
