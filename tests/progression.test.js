import test from 'node:test';
import assert from 'node:assert/strict';
import { merge } from '../src/progress.js';

test('merge combines zones and preserves _v', () => {
  const result = merge({ s3: { story: true }, _v: 1 }, { s3: { quiz: true }, iam: { story: true }, _v: 1 });
  assert.deepEqual(result.s3, { story: true, quiz: true });
  assert.ok(result.iam.story);
  assert.equal(result._v, 1);
});

test('merge excludes _v from zone merging', () => {
  const result = merge({ _v: 1, s3: { badge: true } }, { _v: 1 });
  assert.ok(!result.s3._v);
});
