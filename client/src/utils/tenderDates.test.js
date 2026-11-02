import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import test from 'node:test';
import { serializeTenderDates } from './tenderDates.js';

test('Nepal bidding times survive saving on a UTC server and displaying locally', () => {
  const script = `
    import assert from 'node:assert/strict';
    import { serializeTenderDates } from ${JSON.stringify(new URL('./tenderDates.js', import.meta.url).href)};
    const form = {
      biddingStartDate: '2026-11-01T09:00',
      biddingEndDate: '2026-11-02T17:30',
      deliveryDeadline: '2026-11-10',
    };
    const payload = serializeTenderDates(form);
    assert.equal(payload.biddingStartDate, '2026-11-01T03:15:00.000Z');
    assert.equal(payload.biddingEndDate, '2026-11-02T11:45:00.000Z');
    assert.equal(payload.deliveryDeadline, form.deliveryDeadline);
    assert.equal(form.biddingEndDate, '2026-11-02T17:30');
    console.log(JSON.stringify(payload));
  `;
  const payload = execFileSync(process.execPath, ['--input-type=module', '-e', script], {
    env: { ...process.env, TZ: 'Asia/Kathmandu' }, encoding: 'utf8',
  }).trim();
  const stored = execFileSync(process.execPath, ['-e', `
    const payload = JSON.parse(process.argv[1]);
    console.log(JSON.stringify({
      start: new Date(payload.biddingStartDate).toISOString(),
      end: new Date(payload.biddingEndDate).toISOString(),
    }));
  `, payload], { env: { ...process.env, TZ: 'UTC' }, encoding: 'utf8' }).trim();
  execFileSync(process.execPath, ['-e', `
    const assert = require('node:assert/strict');
    const stored = JSON.parse(process.argv[1]);
    const start = new Date(stored.start);
    const end = new Date(stored.end);
    assert.equal(start.getHours(), 9);
    assert.equal(start.getMinutes(), 0);
    assert.equal(end.getHours(), 17);
    assert.equal(end.getMinutes(), 30);
    assert.equal(end.getDate(), 2);
  `, stored], { env: { ...process.env, TZ: 'Asia/Kathmandu' } });
});

test('partial updates and an optional empty start date are preserved', () => {
  assert.deepEqual(serializeTenderDates({ title: 'Updated' }), { title: 'Updated' });
  assert.deepEqual(serializeTenderDates({ biddingStartDate: '' }), { biddingStartDate: '' });
});

test('timestamps with an explicit timezone keep the same instant', () => {
  assert.equal(serializeTenderDates({
    biddingEndDate: '2026-11-02T17:30:00+05:45',
  }).biddingEndDate, '2026-11-02T11:45:00.000Z');
});
