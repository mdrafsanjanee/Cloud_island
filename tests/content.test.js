import test from 'node:test';
import assert from 'node:assert/strict';
import { shown } from '../src/text.js';

test('captions use normal spelling', () => {
  assert.equal(shown('Open S E S and I A M with an I D.'), 'Open SES and IAM with an ID.');
});
