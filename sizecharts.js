/* Size charts for the customer catalogue (c.html) — same charts as the app's Inventory Size filter (copied from app.js, Dec 14) */
(() => {
if (window.SIZE_CHARTS) return;
const RING_SIZES = [[39,'B',1],[40,'C',1.5],[41,'C½',1.75],[42,'D',2],[43,'E',2.5],[44,'F',3],[45,'G',3.5],[46,'G½',3.75],[47,'H',4],[48,'I',4.5],[49,'J½',5],[50,'K',5.25],[51,'K½',5.5],[52,'L½',6],[53,'M½',6.5],[54,'N½',7],[55,'O',7.25],[56,'O½',7.5],[57,'P½',8],[58,'Q½',8.5],[59,'R',8.75],[60,'R½',9],[61,'S½',9.5],[62,'T½',10],[63,'U½',10.5],[64,'V',10.75],[65,'V½',11],[66,'W½',11.5],[67,'Y',12],[68,'Z',12.5],[69,'Z½',12.75],[70,'Z+1',13],[71,'Z+1½',13.5],[72,'Z+2',14],[73,'Z+2½',14.25],[74,'Z+3',14.5],[75,'Z+3½',15],[76,'Z+4',15.5],[77,'Z+5',16]]
 .map(([eu, uk, us]) => ({eu, uk, us, label: `EU ${eu} · UK ${uk} · US ${String(us).replace('.25', '¼').replace('.75', '¾').replace('.5', '½')}`}));
/* a ring's saved size ("EU 54", "54", "US 7", "UK N½") → its row in the chart */
const ringRow = sz => {
 const t = String(sz || '').trim(); let m;
 if ((m = t.match(/^(?:EU\s*)?(\d{2}(?:\.\d+)?)\s*(?:mm)?$/i)) || (m = t.match(/EU\s*(\d{2}(?:\.\d+)?)/i))) { const v = Math.round(parseFloat(m[1])); return RING_SIZES.find(r => r.eu === v) || null; }
 if ((m = t.match(/US\s*(\d{1,2}(?:\.5)?)\s*(½)?/i))) { const v = parseFloat(m[1]) + (m[2] ? .5 : 0); return RING_SIZES.find(r => r.us === v) || null; }
 if ((m = t.match(/UK\s*([A-Z](?:\+\d)?)\s*(½|1\/2)?/i))) { const v = m[1].toUpperCase() + (m[2] ? '½' : ''); return RING_SIZES.find(r => r.uk === v) || null; }
 return null;
};
/* Dec 13 (Albert): bracelet length chart for the Size filter, shown cm - inch (14 to 22 cm, every 0.5 cm) */
const BRACELET_SIZES = Array.from({length: 17}, (_, n) => 14 + n / 2).map(cm => ({cm, inch: Math.round(cm / 2.54 * 10) / 10, label: `CM ${cm} · IN ${(Math.round(cm / 2.54 * 10) / 10).toFixed(1)}`}));
/* a bracelet's saved size ("17 cm", "170mm", "17", "6.7 in", 6.7") → its row (nearest half cm) */
const cmOf = sz => {
 const t = String(sz || '').trim().toLowerCase(); let m, cm = null;
 if ((m = t.match(/(\d+(?:\.\d+)?)\s*mm/))) cm = parseFloat(m[1]) / 10;
 else if ((m = t.match(/(\d+(?:\.\d+)?)\s*cm/))) cm = parseFloat(m[1]);
 else if ((m = t.match(/(\d+(?:\.\d+)?)\s*(?:in|inch|inches|"|″)/))) cm = parseFloat(m[1]) * 2.54;
 else if ((m = t.match(/^(\d+(?:\.\d+)?)$/))) { const v = parseFloat(m[1]); cm = v >= 100 ? v / 10 : v >= 12 ? v : v * 2.54; }
 return cm;
};
const braceletRow = sz => { const cm = cmOf(sz); if (cm == null) return null; const r = Math.round(cm * 2) / 2; return BRACELET_SIZES.find(b => b.cm === r) || null; };
/* Dec 13 (Albert): pendant chain length, cm - inch, 35 to 60 cm every 1 cm */
const PENDANT_SIZES = Array.from({length: 26}, (_, n) => 35 + n).map(cm => ({cm, inch: Math.round(cm / 2.54 * 10) / 10, label: `CM ${cm} · IN ${(Math.round(cm / 2.54 * 10) / 10).toFixed(1)}`}));
const pendantRow = sz => { const cm = cmOf(sz); if (cm == null) return null; const r = Math.round(cm); return PENDANT_SIZES.find(b => b.cm === r) || null; };
window.SIZE_CHARTS = Object.freeze({RING_SIZES, ringRow, BRACELET_SIZES, braceletRow, PENDANT_SIZES, pendantRow});
})();
