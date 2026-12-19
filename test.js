// Run: node test.js
const assert = require('assert');
const { parseMoney, parseLaps, isFull, matches } = require('./torn-racing-filter.user.js');

assert.strictEqual(parseMoney('$3m'), 3e6);
assert.strictEqual(parseMoney('$100k'), 1e5);
assert.strictEqual(parseMoney('$4k'), 4e3);
assert.strictEqual(parseMoney('$100'), 100);
assert.strictEqual(parseMoney('$0'), 0);
assert.strictEqual(parseMoney('1.5m'), 1.5e6);
assert.strictEqual(parseLaps('Two Islands (100 laps)'), 100);
assert.strictEqual(parseLaps('Docks (1 lap)'), 1);
assert.strictEqual(isFull('100 / 100'), true);
assert.strictEqual(isFull('9 / 100'), false);

const race = { text: 'kush trials two islands (100 laps) stock trident', laps: 100, fee: 0, full: false, password: true, noCar: false };
const none = { text: '', maxLaps: '', maxFee: '', hidePassword: false, hideFull: false, hideNoCar: false };
assert.ok(matches(race, none));
assert.ok(matches(race, { ...none, text: 'Trident' }));
assert.ok(!matches(race, { ...none, text: 'docks' }));
assert.ok(!matches(race, { ...none, maxLaps: '50' }));
assert.ok(matches(race, { ...none, maxFee: '0' }));
assert.ok(!matches(race, { ...none, hidePassword: true }));
console.log('ok');
