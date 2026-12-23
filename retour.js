/* retour.js : le bouton « précédent » du téléphone revient à l'écran d'avant au lieu de fermer l'appli (demandé par João le 2026-12-23).
   Même fichier dans Joao, nocturne et mes-monstres ; chaque appli donne son adaptateur à RETOUR.init({...}) :
   id() écran affiché · go(id) y revenir · home écran de départ · skip(id) jamais mémorisé
   layers() nombre de choses ouvertes par-dessus · up() ferme la plus haute · busy() texte si une partie est en cours (2 appuis pour quitter).
   Principe : le navigateur garde autant de crans d'historique que l'appli a de niveaux ouverts, plus un pour la confirmation de sortie. */
(() => {
  "use strict";
  if (window.RETOUR) return;
  const WAIT = 2500, MAX = 6, stack = [];
  let A = null, H = 0, last = null, armed = 0, armedL = 0, silent = 0, quiet = null;
  const n0 = () => (history.state && history.state.rt) || 0;
  const isArmed = () => Date.now() < armed && A.layers() === armedL; // un avertissement ne vaut que pour l'écran où il est apparu
  function toast(t) {
    let e = document.getElementById("rt-toast");
    if (!e) { e = document.createElement("div"); e.id = "rt-toast"; e.setAttribute("role", "status"); e.style.cssText = "position:fixed;left:50%;bottom:calc(112px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:99999;background:#1b1c22;color:#fff;font:600 15px/1.3 system-ui,sans-serif;padding:12px 20px;border-radius:99px;max-width:86vw;text-align:center;box-shadow:0 10px 30px -10px rgba(0,0,0,.6);pointer-events:none"; document.body.appendChild(e); }
    e.textContent = t; e.hidden = false; clearTimeout(e._t); e._t = setTimeout(() => { e.hidden = true; }, WAIT);
  }
  // Mémorise l'écran quitté. Un écran déjà dans la pile n'y est pas deux fois : on ne tourne jamais en rond.
  function note() {
    const id = A.id(); if (id === last) return;
    if (last != null && !(A.skip && A.skip(last))) stack.push(last);
    last = id;
    if (id === A.home) stack.length = 0;
    const i = stack.indexOf(id); if (i >= 0) stack.length = i;
    if (stack.length > MAX) stack.splice(0, stack.length - MAX);
  }
  const want = () => { const L = A.layers(), a = isArmed(); return L + stack.length + (L && !a && A.busy && A.busy() ? 1 : 0) + (a && !L ? 0 : 1); };
  // Aligne l'historique du navigateur sur l'appli.
  function settle() {
    if (!A || silent) return;
    note(); const w = want();
    if (H > w) { const d = H - w; silent = 1; quiet = setTimeout(() => { silent = 0; H = n0(); }, 700); history.go(-d); }
    else while (H < w) { H++; history.pushState({ rt: H }, ""); }
  }
  addEventListener("popstate", () => {
    if (!A) return;
    if (silent) { silent = 0; clearTimeout(quiet); H = n0(); return; }
    const n = n0(), fwd = n > H; H = n;
    if (!fwd) {
      note(); const L = A.layers(), b = L && A.busy ? A.busy() : "";
      try {
        if (b && !isArmed()) { armed = Date.now() + WAIT; armedL = L; toast(b); }
        else if (L) { armed = 0; A.up(); }
        else if (stack.length) { armed = 0; const id = stack.pop(); last = id; A.go(id); last = A.id(); }
        else { armed = Date.now() + WAIT; armedL = 0; toast("Encore une fois pour quitter"); }
      } catch (e) { console.warn("retour", e); }
      if (armed) setTimeout(settle, WAIT + 50);
    }
    setTimeout(settle, 60);
  });
  let t1, t2; const soon = () => { clearTimeout(t1); clearTimeout(t2); t1 = setTimeout(settle, 250); t2 = setTimeout(settle, 1100); };
  ["pointerup", "click", "keyup"].forEach(k => addEventListener(k, soon, { capture: true, passive: true }));
  window.RETOUR = { init(a) { A = a; H = n0(); last = A.id(); settle(); }, get state() { return { H, stack: stack.slice(), last }; } };
})();
