const fs = require("fs"),
  adhan = require(process.cwd() + "/assets/adhan.js"),
  localStorage = { getItem: () => null };
eval(
  fs.readFileSync("time.js", "utf8") +
    `
if(process.argv.includes("--adjusted"))cfg.method="MAAdjusted"
const dir=process.argv[2]+'/'
const data=JSON.parse(fs.readFileSync(dir+'data/cities.json')).cities
const mins=s=>Number(s.slice(0,2))*60+Number(s.slice(3))
const raw=fs.readFileSync(dir+'tests/fixtures/habous_58_2026-10-03.html','utf8').split('id="horaire"')[1].split('</table>')[0]
const rows=raw.split('</tr>').slice(1).map(line=>line.match(/[0-9]{2}:[0-9]{2}/g)).filter(Boolean)
function deltas(days){
 return Object.entries(days).map(([d,v])=>[d,...times(d).map(({k,t,i})=>mins(clock(t))-mins(v[k]||v[i]))])
}
const collect={}
for(const [city,[lat,lon]] of Object.entries(cities)){
 cfg.lat=lat;cfg.lon=lon
 const c=data.find(x=>x.name_ar===city)
 const json=JSON.parse(fs.readFileSync(dir+'data/times/'+c.id+'.json'))
 collect[city]=deltas(json.days)
 if(c.id===58)collect.archive=deltas(Object.fromEntries(rows.map((v,i)=>[shift('2026-09-13',i),v])))
}
const comparisons=Object.entries(collect).filter(([city])=>city!=='archive').flatMap(([,rows])=>rows)
console.log(comparisons.length,Object.keys(prayers).map((k,i)=>{
 const v=comparisons.map(r=>r[i+1])
 return [k,Math.min(...v),Math.max(...v),(v.reduce((a,b)=>a+Math.abs(b),0)/v.length).toFixed(2)]
}))
for(const [city,rows] of Object.entries(collect)){
 console.log(city,rows.length,rows[0][0],rows.at(-1)[0],Object.keys(prayers).map((_,i)=>{
 const values=rows.map(r=>r[i+1]).sort((a,b)=>a-b)
 return [values[0],values[Math.floor(values.length/2)],values.at(-1)]
 }))
}`,
);
