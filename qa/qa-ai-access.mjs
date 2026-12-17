import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import { createAiAccess } from '../server/aiAccess.mjs';

const authUrl = 'https://auth.example.invalid';
const fixtureToken = 'eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ0ZXN0In0.dGVzdA';
const fixtureId = 'f6e43244-9ac2-4426-b754-94535ab87553';
const env = {
  VITE_SUPABASE_URL: authUrl,
  VITE_SUPABASE_ANON_KEY: 'synthetic-public-key',
};

function fakeResponse() {
  return Object.assign(new EventEmitter(), {
    status: null,
    headers: {},
    writableEnded: false,
    writeHead(status, headers) {
      this.status = status;
      Object.assign(this.headers, headers);
    },
    setHeader(name, value) { this.headers[name] = value; },
    end() {
      this.writableEnded = true;
      this.emit('finish');
    },
  });
}

function verifiedUser({ guest = false } = {}) {
  return {
    ok: true,
    status: 200,
    json: async () => ({ id: fixtureId, is_anonymous: guest }),
  };
}

const authenticated = () => ({
  method: 'POST',
  headers: { authorization: 'Bearer ' + fixtureToken },
});

test('allows an identity returned by the configured verifier', async () => {
  let verifierRequest;
  const authorize = createAiAccess({
    env,
    fetchImpl: async (url, options) => {
      verifierRequest = { url, options };
      return verifiedUser();
    },
  });
  const res = fakeResponse();
  assert.equal(await authorize(authenticated(), res), true);
  assert.equal(res.writableEnded, false);
  assert.equal(String(verifierRequest.url), authUrl + '/auth/v1/user');
  assert.equal(new Headers(verifierRequest.options.headers).get('authorization'), 'Bearer ' + fixtureToken);
  res.end();
});

test('fails closed if the identity verifier is unavailable', async () => {
  const authorize = createAiAccess({
    env,
    fetchImpl: async () => { throw new Error('synthetic verifier outage'); },
  });
  const res = fakeResponse();
  assert.equal(await authorize(authenticated(), res), false);
  assert.equal(res.status, 503);
});

test('limits requests for a verified guest and resumes after the window', async () => {
  let time = 1_000_000;
  const authorize = createAiAccess({
    env: { ...env, BIMA_AI_GUEST_REQUESTS_PER_MINUTE: '1' },
    now: () => time,
    fetchImpl: async () => verifiedUser({ guest: true }),
  });
  const first = fakeResponse();
  assert.equal(await authorize(authenticated(), first), true);
  first.end();

  const limited = fakeResponse();
  assert.equal(await authorize(authenticated(), limited), false);
  assert.equal(limited.status, 429);

  time += 61_000;
  const next = fakeResponse();
  assert.equal(await authorize(authenticated(), next), true);
  next.end();
});

test('releases concurrency allowance when a response ends', async () => {
  const authorize = createAiAccess({
    env: { ...env, BIMA_AI_MAX_CONCURRENT_PER_USER: '1' },
    fetchImpl: async () => verifiedUser(),
  });
  const running = fakeResponse();
  assert.equal(await authorize(authenticated(), running), true);

  const limited = fakeResponse();
  assert.equal(await authorize(authenticated(), limited), false);
  assert.equal(limited.status, 429);

  running.end();
  const next = fakeResponse();
  assert.equal(await authorize(authenticated(), next), true);
  next.end();
});

test('rejects a request without a session without consulting the verifier', async () => {
  let calls = 0;
  const authorize = createAiAccess({
    env,
    fetchImpl: async () => {
      calls++;
      return verifiedUser();
    },
  });
  const res = fakeResponse();
  assert.equal(await authorize({ method: 'POST', headers: {} }, res), false);
  assert.equal(res.status, 401);
  assert.equal(calls, 0);
});

test('honors the process request budget across verified identities', async () => {
  let calls = 0;
  const authorize = createAiAccess({
    env: { ...env, BIMA_AI_GLOBAL_REQUESTS_PER_MINUTE: '1' },
    now: () => 1_000_000,
    fetchImpl: async () => {
      const id = calls++ === 0 ? fixtureId : '0377c913-e725-4cbc-a7ce-feb5ab44fda8';
      return { ok: true, status: 200, json: async () => ({ id, is_anonymous: false }) };
    },
  });
  const first = fakeResponse();
  assert.equal(await authorize(authenticated(), first), true);
  first.end();
  const second = fakeResponse();
  assert.equal(await authorize({
    method: 'POST',
    headers: { authorization: 'Bearer ' + fixtureToken + 'Mg' },
  }, second), false);
  assert.equal(second.status, 429);
});
