// A tape and carton cross-check for rectangular straight-plank rooms.
// Run with Node 20+ and JSON on stdin. No network, file writes or dependencies.
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

function check(ok, why) {
  if (!ok) throw new Error(why);
}

function toMicrons(value, field) {
  check(typeof value === 'string' && value.length <= 40, field + ' needs a measurement with units');
  const s = value.trim().toLowerCase().replace(/[′']/g,'ft').replace(/[″"]/g,'in').replace(/\s+/g,' ');
  const metric = /^(\d{1,7}(?:\.\d{1,7})?|\.\d{1,7}) *(mm|cm|m|ft|in)$/.exec(s);
  if (metric) {
    const [,number,unit] = metric;
    const [whole,decimal=''] = number.split('.');
    const multiplier = {mm:1000n,cm:10000n,m:1000000n,ft:304800n,in:25400n}[unit];
    const divisor = 10n ** BigInt(decimal.length);
    return Number((BigInt(whole + decimal) * multiplier + divisor/2n) / divisor);
  }
  const pair = /^(\d{1,6}) *ft *-? *(.+in)$/.exec(s);
  const inch = pair ? pair[2] : s;
  const fraction = /^(?:(\d{1,6})[ -])?(\d{1,5})\/(\d{1,5}) *in$/.exec(inch);
  let tail;
  if (fraction) {
    const [,a='0',b,c] = fraction;
    check(+c && +b < +c, field + ' needs a proper inch fraction');
    tail = +a * 25400 + Math.floor((+b * 25400 + +c / 2) / +c);
  } else {
    check(pair && /^(?:\d{1,2}(?:\.\d{1,6})?|\.\d{1,6}) *in$/.test(inch), field + ' has invalid units or format');
    tail = toMicrons(inch,field);
  }
  check(!pair || tail < 304800, field + ' needs fewer than 12 inches after feet');
  return (pair ? +pair[1]*304800 : 0) + tail;
}

const round = (n,places=4) => Number(n.toFixed(places));
const mm = n => n/1000;
const ceilDiv = (n,d) => Number((n+d-1n)/d);

export function measure(input) {
  check(input && typeof input === 'object' && !Array.isArray(input),'Expected a single JSON object');
  const fields = ['length','width','pl','pw','gap','min','offset','kerf'];
  const {pack,extra,price=0} = input;
  const allowed = [...fields,'pack','extra','price'];
  check(Object.keys(input).every(k => allowed.includes(k)), 'Unknown input field');
  check(Number.isInteger(pack) && pack>=1 && pack<=1000,'pack must be 1 to 1,000 whole boards');
  check(Number.isFinite(extra) && extra>=0 && extra<=100 && /^\d+(\.\d{1,4})?$/.test(String(extra)),
    'extra must be 0 to 100 percent with at most four decimal places');
  check(Number.isFinite(price) && price>=0 && price<=1e6 && /^\d+(\.\d{1,2})?$/.test(String(price)),
    'price must be a box price in USD with at most two decimal places');
  const dims = {};
  for (const key of fields) {
    const n = toMicrons(input[key],key);
    check(n<=2e9 && (n>0 || key==='gap' || key==='kerf'),key+' is out of range');
    dims[key] = n;
  }
  const {length,width,pl,pw,gap,min,offset,kerf} = dims;
  const run = length-2*gap, span = width-2*gap;
  check(run>0 && span>0 && min<=Math.min(pl,run) && kerf<pl && offset<=pl,
    'Check clear lengths, end minimum, kerf and stagger');
  const rows = Math.ceil(span/pw);
  check(rows<=300 && Math.ceil(run/pl)*rows<=6000,'Exceeds the lengthwise planner size limit');
  const bothEdges = span-Math.max(0,rows-2)*pw;
  const first = rows===1 ? span : Math.floor(bothEdges/2);
  const area = BigInt(run)*BigInt(span);
  const plank = BigInt(pl)*BigInt(pw);
  const floorBoards = ceilDiv(area,plank);
  const target = ceilDiv(BigInt(floorBoards)*BigInt(1000000+Math.round(extra*10000)),1000000n);
  const boxes = Math.ceil(target/pack);
  const metric = Object.fromEntries(fields.map(key => [key,mm(dims[key])]));
  const params = new URLSearchParams({u:'mm',dir:'l',mix:0,...metric,pack,extra,price});
  return {
    plan_mm: metric,
    clear_mm: [mm(run),mm(span)],
    lengthwise_rows: rows,
    first_last_mm: [mm(first),mm(rows===1 ? span : bothEdges-first)],
    clear_sq_ft: round(Number(area)/304800**2),
    face_sq_ft_per_box: round(Number(plank*BigInt(pack))/304800**2),
    lower_bound: {boards_before_extra:floorBoards,boards_with_extra:target,boxes,
      usd_before_tax:price ? round(price*boxes,2) : null},
    limitation: 'Area only. Check cuts, joint spacing and usable offcuts before ordering.',
    planner: 'https://planktally.pages.dev/#'+params
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const input = readFileSync(0,'utf8').replace(/^\uFEFF/,'');
    check(input.length <= 4096,'Supply one small measurement record');
    let data;
    try { data = JSON.parse(input) } catch { throw new Error('Invalid JSON') }
    console.log(JSON.stringify(measure(data),null,2));
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
