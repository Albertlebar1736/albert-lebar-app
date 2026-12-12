/* BOM preview demo (Dec 12): the real app code, with a pretend database in this browser tab.
   Every name and number below is invented for screenshots. Nothing is read from or written to the real database.
   Preview branch only: this file is removed before the BOM tab goes live. */
(() => {
const REF = 'fwzholwhnxgzjnrtidhv', ME = 'owner@demo.example';
const b64 = o => btoa(JSON.stringify(o)).replace(/=+$/, '').replace(/\+/g, '-').replace(/\//g, '_');
const exp = Math.floor(Date.now() / 1000) + 86400 * 30;
const user = {id: '00000000-0000-4000-8000-000000000001', aud: 'authenticated', role: 'authenticated', email: ME, app_metadata: {}, user_metadata: {}, created_at: '2026-01-01T00:00:00Z'};
const jwt = b64({alg: 'HS256', typ: 'JWT'}) + '.' + b64({sub: user.id, email: ME, role: 'authenticated', aud: 'authenticated', exp}) + '.demo';
const session = {access_token: jwt, token_type: 'bearer', expires_in: 86400 * 30, expires_at: exp, refresh_token: 'demo', user};
localStorage.setItem('sb-' + REF + '-auth-token', JSON.stringify(session));
try { sessionStorage.removeItem('al_viewas'); } catch (e) {}
const now = new Date(), ago = d => new Date(now - d * 864e5).toISOString();
const it = (id, sku, name, category, karat, color, w, cat) => ({id, sku, name, category, karat, color, weight_g: w, stones: '', cost: null, price: null, qty: 1, location: 'Showroom', in_catalogue: true, notes: '', created_at: ago(40), size: '52', deleted_at: null, photo_path: null, audience: 'Hidden', catalogue: cat || 'Lebar', photos: [], dia_ct: null, dia_pcs: null, dia_quality: null, video: null});
const L = (bom_id, sort_order, section, part_no, description, type, qty, unit, unit_cost, gold) => ({id: bom_id * 100 + sort_order, bom_id, sort_order, section, part_no, description, type, qty, unit, unit_cost, use_live_gold: !!gold, karat: gold || null, material_id: null, supplier_id: null, note: null, created_at: ago(9)});
const bom = (id, item_id, name, version, status, ring, sale, days, tpl) => ({id, item_id, name, version, status, is_template: !!tpl, ring_size: ring, sale_price_ex_vat: sale, vat_rate: 18, notes: tpl ? 'Demo template with invented figures.' : null, prepared_by: tpl ? 'Demo' : ME, created_at: ago(days + 2), updated_at: ago(days), deleted_at: null});
const DB = {
 items: [it(1, 'D-101', 'Solitaire ring', 'Ring', '14K', 'White', 3.4), it(2, 'D-102', 'Three-stone ring', 'Ring', '14K', 'Yellow', 3.9), it(3, 'D-103', 'Double halo ring', 'Ring', '18K', 'White', 4.6),
  it(4, 'D-104', 'טבעת אירוסין קלאסית', 'Ring', '14K', 'Rose', 3.1), it(5, 'D-105', 'Hoop earrings', 'Earrings', '14K', 'Yellow', 5.2), it(6, 'D-106', 'Tennis bracelet', 'Bracelet', '14K', 'White', 9.8, 'Partner')],
 boms: [bom(11, 1, 'Solitaire ring', '1.0', 'Approved', '52 EU (US 6)', 9800, 1), bom(12, 2, 'Three-stone ring', '0.9', 'Draft', '52 EU (US 6)', 12500, 0), bom(13, 3, 'Double halo ring', '1.0', 'Archived', '54 EU (US 7)', 19000, 20),
  bom(14, 3, 'Double halo ring', '1.1', 'Approved', '54 EU (US 7)', 21000, 3), bom(15, 4, 'טבעת אירוסין קלאסית', '1.0', 'Draft', '50 EU (US 5¼)', null, 2),
  bom(1, null, 'Solitaire ring template (demo)', '1.0', 'Draft', '52 EU (US 6)', 9000, 30, true), bom(2, null, 'Three-stone ring template (demo)', '1.0', 'Draft', '52 EU (US 6)', 12000, 30, true), bom(3, null, 'Double-halo ring template (demo)', '1.0', 'Draft', '52 EU (US 6)', 20000, 30, true)],
 bom_lines: []
};
const lines = (id, extra) => [L(id, 1, 'Body', 'MT-14W', 'Gold for the shank, cast', 'Raw material', 2.9, 'g', 230, '14K'), L(id, 2, 'Body', 'LB-CST', 'Casting and clean-up', 'Labor', 1, 'pc', 160),
  L(id, 3, 'Settings', 'PT-H4', 'Four-claw head', 'Purchased part', 1, 'pc', 140), L(id, 4, 'Stones', 'ST-C05', 'Centre stone, lab grown, round', 'Stone', 0.5, 'ct', 3200),
  ...extra, L(id, 8, 'Finishing & packaging', 'LB-POL', 'ליטוש, ניקוי ובדיקה סופית', 'Labor', 1, 'pc', 120), L(id, 9, 'Finishing & packaging', 'PK-BOX', 'Ring box and pouch', 'Packaging', 1, 'pc', 45),
  L(id, 10, 'Other', 'SV-HM', 'Hallmark and certificate', 'Service', 1, 'pc', 90)];
DB.bom_lines = [...lines(11, []), ...lines(12, [L(12, 5, 'Stones', 'ST-S02', 'Side stones, 2 pcs', 'Stone', 0.3, 'ct', 1900)]),
  ...lines(13, [L(13, 5, 'Stones', 'ST-M01', 'Melee for halo, 32 pcs', 'Stone', 0.4, 'ct', 1500)]), ...lines(14, [L(14, 5, 'Stones', 'ST-M01', 'Melee for halo, 36 pcs', 'Stone', 0.45, 'ct', 1500), L(14, 6, 'Settings', 'LB-SET', 'Setting of the halo', 'Labor', 36, 'pc', 9)]),
  ...lines(15, []), ...lines(1, []), ...lines(2, [L(2, 5, 'Stones', 'ST-S02', 'Side stones, 2 pcs', 'Stone', 0.3, 'ct', 1900)]), ...lines(3, [L(3, 5, 'Stones', 'ST-M01', 'Melee for halo', 'Stone', 0.4, 'ct', 1500)])];
const staff = (email, name, perm, can_see, owner) => ({email, name, role: owner ? 'Owner' : 'Team', access: null, is_owner: !!owner, created_at: ago(90), view_only: perm === 'View only', phone: null, photo_path: null, phone_cc: null, city: 'Tel Aviv', emergency_contact: null, start_date: '2026-01-01', employment: 'Full time', working_days: null, permission: perm, can_see, notes: null, active: true, last_seen_at: ago(0), address: null, zip_code: null, details_sent_at: null, details_seen_at: null, details_asked_at: null, phone_optional: true});
DB.staff = [staff(ME, 'Demo owner', 'Admin', null, true), staff('dana@demo.example', 'Dana (demo)', 'Edit', ['Dashboard', 'Inventory', 'Stock', 'BOM', '-BOM/Delete']), staff('noa@demo.example', 'Noa (demo)', 'View only', ['Inventory', 'Catalogue'])];
['materials', 'stock_moves', 'customers', 'suppliers', 'orders', 'todos', 'item_pieces', 'app_changes', 'customer_catalogues', 'checklists', 'item_codes'].forEach(t => DB[t] = DB[t] || []);
let seq = 1000;
const json = (b, s, h) => new Response(b === null ? null : JSON.stringify(b), {status: s || 200, headers: Object.assign({'content-type': 'application/json'}, h || {})});
const test = (row, k, v) => {
  const neg = v.startsWith('not.'); if (neg) v = v.slice(4);
  const i = v.indexOf('.'), op = v.slice(0, i), val = decodeURIComponent(v.slice(i + 1)), x = row[k];
  let r = true;
  if (op === 'eq') r = String(x) === val; else if (op === 'neq') r = String(x) !== val;
  else if (op === 'is') r = val === 'null' ? x == null : String(x) === val;
  else if (op === 'in') r = val.replace(/^\(|\)$/g, '').split(',').map(s => s.replace(/^"|"$/g, '')).includes(String(x));
  else if (op === 'gte') r = x >= val; else if (op === 'lte') r = x <= val;
  return neg ? !r : r;
};
const pick = (t, sp) => (DB[t] || []).filter(row => [...sp].every(([k, v]) => ['select', 'order', 'limit', 'offset', 'columns', 'on_conflict'].includes(k) || k === 'or' || test(row, k, v)));
const shape = (t, rows, sel) => !/bom_lines\(/.test(sel || '') ? rows : rows.map(r => ({...r, bom_lines: DB.bom_lines.filter(l => l.bom_id === r.id)}));
const f0 = window.fetch.bind(window);
window.fetch = async (input, init) => {
  const url = new URL(String((input && input.url) || input), location.href);
  if (!url.hostname.endsWith('.supabase.co')) return f0(input, init);
  const m = String((init && init.method) || 'GET').toUpperCase(), p = url.pathname, sp = url.searchParams;
  const hd = new Headers((init && init.headers) || {}), one = /pgrst\.object/.test(hd.get('accept') || ''), body = init && init.body ? JSON.parse(init.body) : null;
  if (p.startsWith('/auth/v1/')) { if (p.endsWith('/user')) return json(user); if (p.endsWith('/token')) return json(session); return json({}, 204 === 0 ? 200 : 200); }
  if (p.startsWith('/storage/v1/')) { const ps = (body && body.paths) || []; return json(ps.map(x => ({path: x, signedURL: null, error: 'demo'}))); }
  if (p.startsWith('/realtime/')) return json({});
  const rpc = p.match(/\/rest\/v1\/rpc\/(\w+)/);
  if (rpc) return json({is_staff: true, is_owner: true, can_write: true, sees: true}[rpc[1]] ?? []);
  const t = (p.match(/\/rest\/v1\/(\w+)/) || [])[1]; if (!t) return json([]);
  DB[t] = DB[t] || [];
  if (m === 'GET' || m === 'HEAD') {
   const rows = shape(t, pick(t, sp), sp.get('select'));
   if (one) return rows.length === 1 ? json(rows[0]) : json({code: 'PGRST116', message: 'no rows'}, 406);
   return json(m === 'HEAD' ? null : rows, 200, {'content-range': `0-${rows.length - 1}/${rows.length}`});
  }
  if (m === 'POST') {
   const add = (Array.isArray(body) ? body : [body]).map(r => Object.assign({id: ++seq, created_at: new Date().toISOString(), updated_at: new Date().toISOString(), deleted_at: null, prepared_by: ME, sort_order: 0}, r));
   DB[t].push(...add); const out = shape(t, add, sp.get('select'));
   return one ? json(out[0], 201) : json(out, 201);
  }
  if (m === 'PATCH') { const rows = pick(t, sp); rows.forEach(r => Object.assign(r, body, t === 'boms' ? {updated_at: new Date().toISOString()} : {})); return one ? json(rows[0] || null) : json(rows); }
  if (m === 'DELETE') { const rows = pick(t, sp); DB[t] = DB[t].filter(r => !rows.includes(r)); return json(rows); }
  return json([]);
};
document.addEventListener('DOMContentLoaded', () => document.body.insertAdjacentHTML('beforeend', '<div style="position:fixed;right:10px;bottom:10px;z-index:99;background:#fff7d6;border:1px solid #e3c96b;color:#6b5200;font:600 12px Inter,sans-serif;padding:4px 10px;border-radius:99px;pointer-events:none">Demo data · nothing is saved</div>'));
})();
