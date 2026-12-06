/* ---------- Photos: sign links in batches (the server refuses more than ~1000 photos in one request) ---------- */
(() => {
if (!window.supabase) return;
try {
  const proto = Object.getPrototypeOf(window.supabase.createClient('https://fwzholwhnxgzjnrtidhv.supabase.co', 'sb_publishable_k9FlvSOEhQgwPn3e2OehyQ_5Ush-yg-', {auth: {persistSession: false, autoRefreshToken: false}}).storage.from('item-photos'));
  const orig = proto.createSignedUrls;
  if (!orig || orig._batched) return;
  const SIZE = 300;
  const batched = async function (paths, expiresIn, options) {
    if (!Array.isArray(paths) || paths.length <= SIZE) return orig.call(this, paths, expiresIn, options);
    const parts = [];
    for (let i = 0; i < paths.length; i += SIZE) parts.push(paths.slice(i, i + SIZE));
    const res = await Promise.all(parts.map(p => orig.call(this, p, expiresIn, options)));
    const data = [].concat(...res.map(r => r.data || []));
    const err = res.find(r => r.error);
    return {data: data.length ? data : null, error: data.length ? null : (err ? err.error : null)};
  };
  batched._batched = true;
  proto.createSignedUrls = batched;
} catch (e) {}
})();
