// Live USD/ILS, GBP/ILS (ECB reference rates via Frankfurter) and 24k gold price per gram (gold-api.com).
const OZ = 31.1034768;

async function getJson(url) {
  const r = await fetch(url, { headers: { accept: 'application/json' }, signal: AbortSignal.timeout(8000) });
  if (!r.ok) throw new Error(url + ' -> ' + r.status);
  return r.json();
}

module.exports = async (req, res) => {
  const out = { fx: null, gold: null, errors: [] };
  const [fx, gold] = await Promise.allSettled([
    getJson('https://api.frankfurter.dev/v1/latest?base=USD&symbols=ILS,GBP'),
    getJson('https://api.gold-api.com/price/XAU'),
  ]);
  if (fx.status === 'fulfilled' && fx.value.rates && fx.value.rates.ILS) {
    const { ILS, GBP } = fx.value.rates;
    out.fx = { usd_ils: ILS, gbp_ils: GBP ? ILS / GBP : null, date: fx.value.date, source: 'ECB reference rate' };
  } else out.errors.push('fx');
  if (gold.status === 'fulfilled' && Number(gold.value.price) > 0) {
    out.gold = { usd_per_g: Number(gold.value.price) / OZ, usd_per_oz: Number(gold.value.price), at: gold.value.updatedAt || new Date().toISOString(), source: 'gold-api.com spot' };
  } else out.errors.push('gold');
  res.setHeader('Cache-Control', 's-maxage=300, stale-while-revalidate=900');
  res.status(out.fx || out.gold ? 200 : 502).json(out);
};
