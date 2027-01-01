import test from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import app from '../src/app.js';

test('health endpoint reports server and database readiness', async () => {
  const response = await request(app).get('/api/health');

  assert.equal(response.status, 503);
  assert.equal(response.body.status, 'unavailable');
  assert.equal(response.body.database, 'disconnected');
});

test('unknown API routes return a structured 404', async () => {
  const response = await request(app).get('/api/not-a-route');

  assert.equal(response.status, 404);
  assert.match(response.body.error.message, /Route not found/);
});
