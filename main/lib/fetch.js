/**
 * Fetch utilities that work with both node-fetch v2 (has .buffer()) and
 * standard fetch API (has .arrayBuffer()).
 * Use these instead of calling res.buffer() directly.
 */

async function responseToBuffer(res) {
  // node-fetch v2 has .buffer()
  if (typeof res.buffer === 'function') {
    return res.buffer();
  }
  // Standard fetch API has .arrayBuffer()
  if (typeof res.arrayBuffer === 'function') {
    const ab = await res.arrayBuffer();
    return Buffer.from(ab);
  }
  // Fallback: try to read as text and convert (not ideal for binary)
  const text = await res.text();
  return Buffer.from(text, 'utf8');
}

async function responseToArrayBuffer(res) {
  if (typeof res.arrayBuffer === 'function') {
    return res.arrayBuffer();
  }
  if (typeof res.buffer === 'function') {
    const buf = await res.buffer();
    return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
  }
  const text = await res.text();
  const encoder = new TextEncoder();
  return encoder.encode(text).buffer;
}

module.exports = {
  responseToBuffer,
  responseToArrayBuffer
};