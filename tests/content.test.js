import test from 'node:test';
import assert from 'node:assert/strict';
import village from '../src/content/village.js';
import { shown } from '../src/text.js';

test('every village step uses a listed service and has one right answer', () => {
  for (const step of [...village.steps, village.surge]) {
    if (step.service) assert.ok(village.services.includes(step.service), step.service);
    assert.equal(step.options.filter(([, ok]) => ok).length, 1);
  }
});

test('captions use normal spelling', () => {
  assert.equal(shown('Open S E S and I A M with an I D.'), 'Open SES and IAM with an ID.');
});
