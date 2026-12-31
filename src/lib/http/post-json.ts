/** Sends a request to one of GovCircle's own endpoints. Personal data goes in the body, never in the address. */
export const postJson = (path: `/api/${string}`, body: object, signal?: AbortSignal) =>
  fetch(path, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
    signal,
  });
