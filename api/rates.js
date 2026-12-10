// Live USD/ILS, GBP/ILS (ECB reference rates via Frankfurter) and 24k gold price per gram.
// Gold (Albert, Dec 10): several free sources, tried in order, so one site being down never leaves the app without a price.
const OZ = 31.1034768;
const UA = 'Mozilla/5.0 (compatible; AlbertLebarApp/1.0; +https://albert-lebar-app.vercel.app)';

async function getJson(url) {
  const r = await fetch(url, { headers: { accept: 'application/json', 'user-agent': UA }, signal: AbortSignal.timeout(6000) });
  if (!r.ok) throw new Error(r.status);
  return r.json();
}

const ok = p => Number(p) > 500 && Number(p) < 20000; // a sane USD-per-ounce spot price

const GOLD = [
  ['gold-api.com', async () => {
    const d = await getJson('https://api.gold-api.com/price/XAU');
    return { oz: Number(d.price), at: d.updatedAt };
  }],
  ['Swissquote', async () => {
    const d = await getJson('https://forex-data-feed.swissquote.com/public-quotes/bboquotes/instrument/XAU/USD');
    const q = d && d[0] && d[0].spreadProfilePrices && d[0].spreadProfilePrices[0];
    return { oz: q ? (Number(q.bid) + Number(q.ask)) / 2 : NaN, at: d && d[0] && d[0].ts ? new Date(d[0].ts).toISOString() : null };
  }],
  ['goldprice.org', async () => {
    const d = await getJson('https://data-asg.goldprice.org/dbXRates/USD');
    const it = d && d.items && d.items[0];
    return { oz: it ? Number(it.xauPrice) : NaN, at: d && d.ts ? new Date(d.ts).toISOString() : null };
  }],
  ['Yahoo Finance (gold futures)', async () => {
    const d = await getJson('https://query1.finance.yahoo.com/v8/finance/chart/GC=F?interval=1d&range=1d');
    const m = d && d.chart && d.chart.result && d.chart.result[0] && d.chart.result[0].meta;
    return { oz: m ? Number(m.regularMarketPrice) : NaN, at: m && m.regularMarketTime ? new Date(m.regularMarketTime * 1000).toISOString() : null };
  }],
];

async function gold(tried) {
  for (const [name, get] of GOLD) {
    try {
      const g = await get();
      if (ok(g.oz)) return { usd_per_g: g.oz / OZ, usd_per_oz: g.oz, at: g.at || new Date().toISOString(), source: name };
      tried.push(name + ': no price');
    } catch (e) { tried.push(name + ': ' + (e && e.message || 'failed')); }
  }
  return null;
}

module.exports = async (req, res) => {
  const out = { fx: null, gold: null, errors: [], gold_tried: [] };
  const [fx, g] = await Promise.allSettled([
    getJson('https://api.frankfurter.dev/v1/latest?base=USD&symbols=ILS,GBP'),
    gold(out.gold_tried),
  ]);
  if (fx.status === 'fulfilled' && fx.value.rates && fx.value.rates.ILS) {
    const { ILS, GBP } = fx.value.rates;
    out.fx = { usd_ils: ILS, gbp_ils: GBP ? ILS / GBP : null, date: fx.value.date, source: 'ECB reference rate' };
  } else out.errors.push('fx');
  if (g.status === 'fulfilled' && g.value) out.gold = g.value; else out.errors.push('gold');
  res.setHeader('Cache-Control', out.gold ? 's-maxage=300, stale-while-revalidate=900' : 'no-store');
  res.status(out.fx || out.gold ? 200 : 502).json(out);
};
