import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { domainSchema, normalizeUrl, slugify, slugSchema } from '../src/lib/validation';

process.env.DATABASE_URL ??= 'postgresql://unused@localhost/unused';

describe('validation helpers', () => {
  it('normalises URLs and blocks dangerous schemes', () => {
    assert.equal(normalizeUrl('github.com/me'), 'https://github.com/me');
    assert.equal(normalizeUrl('javascript:alert(1)'), '');
    assert.equal(normalizeUrl('N/A'), '');
    assert.equal(normalizeUrl('mailto:a@b.com'), 'mailto:a@b.com');
  });
  it('slugifies names, including accents', () => {
    assert.equal(slugify('  José Ålvarez Jr. '), 'jose-alvarez-jr');
  });
  it('validates slugs and domains', () => {
    assert.equal(slugSchema.safeParse('api').success, false);
    assert.equal(slugSchema.safeParse('good-slug').success, true);
    assert.equal(domainSchema.parse('https://WWW.Example.com/path'), 'www.example.com');
    assert.equal(domainSchema.safeParse('localhost').success, false);
  });
});

describe('resume parser', () => {
  it('rejects files that are not PDFs', async () => {
    const { parsePdfAndExtractData } = await import('../src/services/resumeParser');
    await assert.rejects(parsePdfAndExtractData(Buffer.from('nope')), { status: 400 });
  });
  it('reads real PDFs and rejects ones with no usable text (422)', async () => {
    const { parsePdfAndExtractData } = await import('../src/services/resumeParser');
    const pdf = readFileSync(path.join(__dirname, 'fixtures', 'hello.pdf'));
    await assert.rejects(parsePdfAndExtractData(pdf), { status: 422 });
  });
});
