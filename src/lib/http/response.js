import { fail } from './errors.js';

export function validate(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) fail(400, 'INVALID_INPUT', 'Check the submitted fields.');
  return result.data;
}
export async function jsonBody(request) {
  const reader = request.body?.getReader();
  if (!reader) return {};
  let size = 0;
  const chunks = [];
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    size += value.length;
    if (size > 16384) { await reader.cancel(); fail(413, 'BODY_TOO_LARGE', 'Request body is too large.'); }
    chunks.push(value);
  }
  try { return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks))); }
  catch { fail(400, 'INVALID_JSON', 'Valid JSON is required.'); }
}
export function jsonResponse(data, { status = 200, meta, cookie, requestId } = {}) {
  const headers = { 'Cache-Control': 'private, no-store', 'Vary': 'Cookie', 'X-Request-Id': requestId };
  if (cookie) headers['Set-Cookie'] = cookie;
  return status === 204 ? new Response(null, { status, headers }) : Response.json({ data, ...(meta ? { meta } : {}) }, { status, headers });
}
