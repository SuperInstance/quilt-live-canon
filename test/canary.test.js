// The canary cell, hashed by the worker's own serializer.
// Run: node test/canary.test.js
const assert = require('node:assert');
const { cellHash } = require('../worker.js');

const dials = Array.from({ length: 16 }, (_, i) => i + 1);
assert.strictEqual(cellHash(1, dials, [2, 3, 4]), '0xe435d91d6d92a1d8');
assert.notStrictEqual(cellHash(1, dials, [2, 3]), '0xe435d91d6d92a1d8');
console.log('PASS — canary cell hashes to 0xe435d91d6d92a1d8');
