// Vérifie histoires.js (histoires du mochi pour le grand) : node tests/histoires.test.js
const fs = require("fs"), vm = require("vm"), path = require("path");
const file = path.join(__dirname, "..", "histoires.js");
let fail = 0; const bad = m => { fail++; console.log("✗ " + m); };
if (!fs.existsSync(file)) { console.log("✗ histoires.js absent"); process.exit(1); }
const src = fs.readFileSync(file, "utf8"), ctx = { window: {} }; vm.runInNewContext(src, ctx);
const H = ctx.window.HIST; if (!H) { console.log("✗ window.HIST absent"); process.exit(1); }
const BANNED = /tdah|\bhpi\b|hyperactiv|diagnostic|trouble|surdou|—/i;
if (BANNED.test(src)) bad("mot interdit ou tiret long : " + src.match(BANNED)[0]);
const E = new Set(H.EMO.map(e => e[0])), O = new Set(H.OUTILS.map(o => o[0]));
if (H.EMO.length !== 12) bad("EMO doit avoir 12 émotions");
if (H.OUTILS.length < 12) bad("OUTILS : au moins 12");
const TH = ["classe", "ecole", "famille", "sport", "amis", "cerveau"], per = {}, ids = new Set();
if (H.LIST.length < 30) bad("au moins 30 histoires (" + H.LIST.length + ")");
for (const s of H.LIST) {
  const w = "[" + s.id + "] ";
  if (ids.has(s.id)) bad(w + "id en double"); ids.add(s.id);
  if (!TH.includes(s.th)) bad(w + "thème inconnu " + s.th); per[s.th] = (per[s.th] || 0) + 1;
  if (!s.titre) bad(w + "titre");
  const ph = (s.recit || []).join(" ").split(/[.!?…]+\s/).filter(Boolean).length;
  if (!Array.isArray(s.recit) || ph < 2 || ph > 6) bad(w + "récit de 2 à 5 phrases (" + ph + ")");
  if (!Array.isArray(s.emo) || s.emo.length < 1 || s.emo.length > 2 || s.emo.some(e => !E.has(e))) bad(w + "emo");
  if (!s.iceberg) bad(w + "iceberg");
  if (!Array.isArray(s.moi) || s.moi.length < 3 || s.moi.length > 4 || s.moi.some(m => !m.t || !m.c)) bad(w + "moi : 3 ou 4 {t,c}");
  if (!s.parent || !s.parent.t || !s.parent.pq) bad(w + "parent {t,pq}");
  if (!s.apres || !s.apres.mal || !s.apres.bien) bad(w + "apres {mal,bien}");
  if (!O.has(s.outil)) bad(w + "outil inconnu " + s.outil);
  const ch = s.mise && s.mise.ch;
  if (!s.mise || !s.mise.s || !Array.isArray(ch) || (ch.length !== 3 && ch.length !== 4) || ch.filter(c => c[0] === 1).length !== 1 || ch.some(c => !c[1] || !c[2])) bad(w + "mise : 3 ou 4 choix dont 1 juste, avec retour");
  else { const L = ch.map(c => c[1].length); if (Math.max(...L) / Math.min(...L) >= 2.2) bad(w + "longueurs des choix trop différentes " + L); }
}
const longest = H.LIST.filter(s => { const ch = s.mise.ch, mx = Math.max(...ch.map(c => c[1].length)); return ch.find(c => c[0] === 1)[1].length === mx; }).length;
if (longest > H.LIST.length * 0.45) bad("la bonne réponse est la plus longue dans " + longest + "/" + H.LIST.length + " histoires (max 45 %) : elle se devine");
const almost = H.LIST.filter(s => s.mise.ch.length === 4).length;
if (almost < H.LIST.length / 3) bad("au moins un tiers des mises avec un 4e choix « presque » tentant (" + almost + "/" + H.LIST.length + ")");
for (const t of TH) if ((per[t] || 0) < 4) bad("thème " + t + " : au moins 4 (" + (per[t] || 0) + ")");
console.log(fail ? fail + " problème(s)" : "OK : " + H.LIST.length + " histoires, " + H.OUTILS.length + " outils");
process.exit(fail ? 1 : 0);
