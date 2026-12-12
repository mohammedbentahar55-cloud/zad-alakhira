const fs = require("fs"),
  assert = require("node:assert/strict"),
  adhan = require(process.cwd() + "/assets/adhan.js");
const localStorage = { getItem: () => null };
eval(
  fs.readFileSync("time.js", "utf8") +
    `
for(const [s,a,b] of [
 ['2024-03-10T02','02:59:59','02:00:00'],['2024-04-14T02','01:59:59','03:00:00'],
 ['2025-02-23T02','02:59:59','02:00:00'],['2025-04-06T02','01:59:59','03:00:00'],
 ['2026-02-15T02','02:59:59','02:00:00'],['2026-03-22T02','01:59:59','03:00:00'],
 ['2026-09-20T01','01:59:59','01:00:00']]){
 const t=Date.parse(s+':00:00Z')
 assert.equal(clock(new Date(t-1000),true),a)
 assert.equal(clock(new Date(t),true),b)
 const before=upcoming(new Date(t-1000)),after=upcoming(new Date(t))
 assert.equal(+before.t,+after.t)
}
assert.equal(clock(new Date('2026-12-12T16:00Z')),'16:00')
assert.equal(date(new Date('2026-04-01T23:59Z')),'2026-04-02')
assert.equal(duration(1),'00:00:01')
assert.equal(duration(-1),'00:00:00')
assert.equal(duration(3600001),'01:00:01')
const digest=require('crypto').createHash('sha256')
for(const [city,[lat,lon]] of Object.entries(cities)){
 Object.assign(cfg,{city,lat,lon})
 for(let i=0;i<365;i++){
 const s=shift('2026-01-01',i),events=times(s)
 for(const {t,i} of events){
 assert(Number.isFinite(+t)&&(!i||t>events[i-1].t))
 digest.update(t.toISOString())
 }
 }
 const events=times('2026-02-15')
 assert.equal(upcoming(events[0].t).k,'dhuhr')
 assert.equal(+upcoming(events[5].t).t,+times('2026-02-16')[0].t)
}
for(const [zone,lat,lon,expected] of [['America/New_York',40.71,-74,'08:00'],['Europe/Paris',48.86,2.35,'14:00'],['Asia/Kolkata',28.61,77.2,'17:30'],['Australia/Sydney',-33.87,151.21,'22:00']]){
 Object.assign(cfg,{zone,lat,lon,method:'MuslimWorldLeague'})
 assert.equal(clock(new Date('2026-07-01T12:00Z')),expected)
 for(const {t,k} of times('2026-07-01')){assert.equal(date(t),zone==='Europe/Paris'&&k==='isha'?'2026-07-02':'2026-07-01');digest.update(t.toISOString())}
}
console.log(process.env.TZ,digest.digest('hex'))
`,
);
