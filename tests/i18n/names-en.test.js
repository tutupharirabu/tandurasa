import assert from 'node:assert/strict';
import { test } from 'node:test';
import EN from '#lib/i18n/names-en.json' with { type: 'json' };
import UMUM from '#lib/flowers/common.json' with { type: 'json' };
import { SHARED } from '#lib/flowers/data.js';
import { JENIS } from '#lib/flowers/species.js';

const ILMIAH = new Set([...JENIS.values()].map(s => s.scientific_name));
test('semua nama Indonesia bawaan punya nama Inggris', () => {
  for (const n of [...[...JENIS.values()].map(s => s.common_name), ...UMUM.map(u => u.nama), ...SHARED.flatMap(f => [f.name, ...(f.parents ?? [])])]) assert.ok(EN[n] || ILMIAH.has(n), n);
});
test('nama Inggris bisa dikembalikan ke satu nama Indonesia dan muat di kolom nama', () => {
  const en = Object.values(EN); assert.equal(new Set(en).size, en.length);
  for (const [k, v] of Object.entries(EN)) { assert.ok(v.length <= 32, v); assert.ok(!(v in EN) || EN[v] === v && k === v, v); }
});
