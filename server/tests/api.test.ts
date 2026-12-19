import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import type { Express } from 'express';
import { buildApp, PDF, startDatabase, stopDatabase } from './helpers';

let app: Express;
const alice = { 'x-test-user': 'user_alice' };
const bob = { 'x-test-user': 'user_bob' };

const upload = (headers: Record<string, string>) =>
  request(app).post('/api/resume/upload').set(headers).attach('resume', PDF, { filename: 'cv.pdf', contentType: 'application/pdf' });

before(async () => {
  await startDatabase();
  app = await buildApp();
});
after(stopDatabase);

describe('health & routing', () => {
  it('reports health and DB readiness', async () => {
    assert.equal((await request(app).get('/health')).body.status, 'ok');
    assert.equal((await request(app).get('/health/ready')).body.database, 'up');
  });
  it('returns JSON 404 for unknown routes', async () => {
    const res = await request(app).get('/nope');
    assert.equal(res.status, 404);
    assert.ok(res.body.error);
  });
  it('lists themes', async () => {
    assert.deepEqual((await request(app).get('/api/resume/themes')).body.themes, ['minimalist', 'editorial', 'blueprint', 'cyberpunk']);
  });
});

describe('auth', () => {
  it('rejects unauthenticated uploads with 401 JSON', async () => {
    const res = await request(app).post('/api/resume/upload');
    assert.equal(res.status, 401);
    assert.match(res.body.error, /sign in/i);
  });
});

describe('upload', () => {
  it('rejects non-PDF files with 400 (was 500)', async () => {
    const res = await request(app).post('/api/resume/upload').set(alice)
      .attach('resume', Buffer.from('hello'), { filename: 'a.txt', contentType: 'text/plain' });
    assert.equal(res.status, 400);
    assert.match(res.body.error, /PDF/);
  });
  it('rejects a missing file', async () => {
    const res = await request(app).post('/api/resume/upload').set(alice);
    assert.equal(res.status, 400);
  });
  it('creates a portfolio with a clean slug and sanitised data', async () => {
    const res = await upload(alice);
    assert.equal(res.status, 201, JSON.stringify(res.body));
    const p = res.body.portfolio;
    assert.equal(p.slug, 'krish-test');
    assert.deepEqual(p.data.skills, ['C++', 'TypeScript']);
    assert.equal(p.data.projects[0].url, 'https://github.com/pankaj4636/x');
    assert.equal(p.data.projects[1].url, '', 'javascript: URL must be stripped');
  });
  it('gives the second portfolio a unique suffixed slug', async () => {
    const res = await upload(alice);
    assert.equal(res.status, 201);
    assert.match(res.body.portfolio.slug, /^krish-test-[0-9a-f]{6}$/);
  });
});

describe('ownership & editing', () => {
  let id = '';
  before(async () => {
    const list = await request(app).get('/api/resume/portfolios').set(alice);
    assert.equal(list.body.portfolios.length, 2);
    assert.equal(list.body.portfolios[0].name, 'Krish Test');
    assert.equal(list.body.portfolios[0].data, undefined, 'list should not ship full data');
    id = list.body.portfolios[0].id;
  });

  it('blocks other users (403) and unknown ids (404)', async () => {
    assert.equal((await request(app).get(`/api/resume/portfolio/${id}`).set(bob)).status, 403);
    assert.equal((await request(app).get('/api/resume/portfolio/does-not-exist').set(alice)).status, 404);
  });
  it('validates and updates the theme', async () => {
    assert.equal((await request(app).put(`/api/resume/portfolio/${id}/theme`).set(alice).send({ theme: 'neon' })).status, 400);
    const res = await request(app).put(`/api/resume/portfolio/${id}/theme`).set(alice).send({ theme: 'cyberpunk' });
    assert.equal(res.body.portfolio.theme, 'cyberpunk');
  });
  it('validates and saves edited data', async () => {
    assert.equal((await request(app).put(`/api/resume/portfolio/${id}/data`).set(alice).send({ data: 'x' })).status, 400);
    const res = await request(app).put(`/api/resume/portfolio/${id}/data`).set(alice)
      .send({ data: { name: '  New Name ', skills: ['Go'], projects: [{ name: 'p', url: 'data:text/html,hi' }], extra: 1 } });
    assert.equal(res.status, 200, JSON.stringify(res.body));
    assert.equal(res.body.portfolio.data.name, 'New Name');
    assert.equal(res.body.portfolio.data.projects[0].url, '');
    assert.equal(res.body.portfolio.data.extra, 1, 'unknown fields are preserved for the frontend');
  });
  it('changes the slug with validation, reserved words and uniqueness', async () => {
    const put = (slug: string) => request(app).put(`/api/resume/portfolio/${id}/slug`).set(alice).send({ slug });
    assert.equal((await put('dashboard')).status, 400);
    assert.equal((await put('Bad Slug!')).status, 400);
    assert.equal((await put('krish-test')).status, 409, 'slug owned by the other portfolio');
    assert.equal((await put('krish-dev')).body.portfolio.slug, 'krish-dev');
    const avail = await request(app).get('/api/resume/slug-available/krish-dev').set(bob);
    assert.equal(avail.body.available, false);
  });
  it('sets, resolves and clears a custom domain', async () => {
    const set = await request(app).put(`/api/resume/portfolio/${id}/domain`).set(alice).send({ domain: 'https://Krish.dev/' });
    assert.equal(set.body.portfolio.customDomain, 'krish.dev');
    assert.equal((await request(app).get('/api/resume/portfolio/domain/KRISH.DEV')).body.slug, 'krish-dev');
    assert.equal((await request(app).put(`/api/resume/portfolio/${id}/domain`).set(alice).send({ domain: 'not a domain' })).status, 400);
    await request(app).put(`/api/resume/portfolio/${id}/domain`).set(alice).send({ domain: null });
    assert.equal((await request(app).get('/api/resume/portfolio/domain/krish.dev')).status, 404);
  });
  it('serves public pages without userId, counts views, and respects unpublish', async () => {
    const pub = await request(app).get('/api/resume/portfolio/slug/KRISH-DEV');
    assert.equal(pub.status, 200);
    assert.equal(pub.body.portfolio.userId, undefined);
    await new Promise((r) => setTimeout(r, 50));
    const again = await request(app).get('/api/resume/portfolio/slug/krish-dev?track=0');
    assert.equal(again.body.portfolio.viewCount, 1);

    await request(app).put(`/api/resume/portfolio/${id}/publish`).set(alice).send({ isPublished: false });
    assert.equal((await request(app).get('/api/resume/portfolio/slug/krish-dev')).status, 404);
  });
  it('deletes only your own portfolio', async () => {
    assert.equal((await request(app).delete(`/api/resume/portfolio/${id}`).set(bob)).status, 403);
    assert.equal((await request(app).delete(`/api/resume/portfolio/${id}`).set(alice)).status, 200);
    assert.equal((await request(app).get(`/api/resume/portfolio/${id}`).set(alice)).status, 404);
  });
});

describe('limits', () => {
  it('rejects malformed JSON bodies with 400', async () => {
    const res = await request(app).put('/api/resume/portfolio/x/theme').set(alice)
      .set('content-type', 'application/json').send('{bad');
    assert.equal(res.status, 400);
  });
});
