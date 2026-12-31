const test = require('node:test');
const assert = require('node:assert/strict');
const { responseToBuffer, responseToArrayBuffer } = require('../main/lib/fetch');

test('responseToBuffer works with node-fetch v2 style response (has .buffer())', async () => {
  const mockResponse = {
    ok: true,
    buffer: async () => Buffer.from('hello world', 'utf8'),
    arrayBuffer: undefined
  };
  const buf = await responseToBuffer(mockResponse);
  assert.ok(Buffer.isBuffer(buf));
  assert.equal(buf.toString('utf8'), 'hello world');
});

test('responseToBuffer works with standard fetch Response (has .arrayBuffer())', async () => {
  const mockResponse = {
    ok: true,
    buffer: undefined,
    arrayBuffer: async () => {
      const encoder = new TextEncoder();
      return encoder.encode('hello world').buffer;
    }
  };
  const buf = await responseToBuffer(mockResponse);
  assert.ok(Buffer.isBuffer(buf));
  assert.equal(buf.toString('utf8'), 'hello world');
});

test('responseToArrayBuffer works with standard fetch Response', async () => {
  const mockResponse = {
    ok: true,
    arrayBuffer: async () => {
      const encoder = new TextEncoder();
      return encoder.encode('hello world').buffer;
    },
    buffer: undefined
  };
  const ab = await responseToArrayBuffer(mockResponse);
  assert.ok(ab instanceof ArrayBuffer);
  const decoder = new TextDecoder();
  assert.equal(decoder.decode(ab), 'hello world');
});

test('responseToArrayBuffer works with node-fetch v2 style response', async () => {
  const mockResponse = {
    ok: true,
    buffer: async () => Buffer.from('hello world', 'utf8'),
    arrayBuffer: undefined
  };
  const ab = await responseToArrayBuffer(mockResponse);
  assert.ok(ab instanceof ArrayBuffer);
  const decoder = new TextDecoder();
  assert.equal(decoder.decode(ab), 'hello world');
});