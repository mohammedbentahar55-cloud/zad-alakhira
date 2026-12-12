const assert = require("node:assert/strict"),
  vm = require("node:vm"),
  fs = require("node:fs");
const x = {
  $: () => ({ addEventListener() {} }),
  shift: (s, i) =>
    new Date(Date.parse(s) + i * 86400000).toISOString().slice(0, 10),
};
vm.runInNewContext(fs.readFileSync("khatmah.js", "utf8"), x);
for (const [name, total] of [
  ["hafs", 6236],
  ["warsh", 6214],
]) {
  const d = require("../data/divisions.json")[name];
  for (let n = 1; n <= 365; n++) {
    let next = 1,
      offset = 0,
      sizes = [];
    for (let i = 0; i < n; i++) {
      const r = x.bounds(i, n, d, total);
      assert.equal(r.lo, next);
      assert.equal(r.from, offset);
      assert(
        r.first >= 1 && r.first <= r.last && r.last <= 604 && r.lo <= r.hi,
      );
      if (n === 30) {
        assert.equal(r.lo, d.hizb[i * 2]);
        assert.equal(r.hi + 1, d.hizb[i * 2 + 2] || total + 1);
      }
      sizes.push(r.b - r.a);
      offset = r.until;
      next = offset ? r.hi : r.hi + 1;
    }
    assert.equal(next, total + 1);
    assert.equal(offset, 0);
    assert(
      Math.min(...sizes) > 0 && Math.max(...sizes) - Math.min(...sizes) <= 1,
    );
  }
  console.log(name, "365 schedules passed");
}
for (const n of [0, 366, 2.5]) assert.throws(() => x.makePlan(n, "2024-01-01"));
for (let n = 1; n <= 365; n++) {
  const p = x.makePlan(n, "2023-12-31");
  p.done = p.dates.flatMap((_, i) => (i % 4 === 1 ? [i] : []));
  for (const delay of [1, Math.ceil(n / 2), n + 10]) {
    const today = x.shift(p.start, delay),
      q = x.redistribute(p, today),
      s = x.schedule(q, today);
    assert.equal(s.missed.length, 0);
    assert(s.due.length >= 1);
    assert.deepEqual(p.done, q.done);
    for (const i of p.done) assert.equal(q.dates[i], p.dates[i]);
    assert.deepEqual(
      s.pending.map((i) => q.dates[i]),
      s.pending.map((i) => q.dates[i]).sort(),
    );
    assert.equal(
      q.dates[s.pending.at(-1)],
      x.shift(today, delay >= n ? s.pending.length - 1 : n - delay - 1),
    );
  }
}
console.log("1095 recovery cases passed");
