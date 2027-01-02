const $ = (id) => document.getElementById(id);
const svg = (corps, cls = '', e = null) => `<svg class="ico ${cls}" viewBox="0 0 18 18" aria-hidden="true"${e === null ? '' : ` data-e="${e}"`}>${corps}</svg>`;
const TOUS = new Map(DYNAMIQUES.flatMap((g) => g.lot).map((d) => [d.id, d]));

/* Commandes dont l'icône est l'une des dynamiques : [dynamique, état montré, miroir]. */
const LIENS = {
  's.global': ['portee', 0], 's.objets': ['portee', 1], 's.nsimple': ['niveau', 0], 's.navance': ['niveau', 1], 's.nexpert': ['niveau', 2],
  'y.mode': ['couches', 1], 'y.ax3': ['axes', 0], 'y.ax5': ['axes', 1], 'b.sons': ['son', 0], 'a.choixtr': ['liste', 0], 'a.choixexp': ['liste', 0],
  'l.cherche': ['recherche', 0], 's.cherche': ['recherche', 0], 'l.imprimable': ['imprimable', 0], 'l.reparer': ['reparer', 1], 'w.orbite': ['orbite', 1],
  'w.ajuster': ['ajuster', 0], 'w.aretes': ['aretes', 1], 'z.lecture': ['lecture', 0], 'z.point': ['viser', 0], 'pq.verr': ['verrou', 1], 't.poser': ['poser', 1],
  't.mesurer': ['mesurer', 2], 'a.trancher': ['decouper', 0], 's.connex': ['connexion', 3], 's.syncimpr': ['sync', 0], 's.syncams': ['sync', 0], 'g.synchro': ['sync', 0],
  'h.maj': ['sync', 0], 'ap.maj': ['sync', 0], 'b.enreg': ['enregistrer', 0], 'f.enreg': ['enregistrer', 0], 'ed.copier': ['copier', 0], 'ed.suppr': ['corbeille', 0],
  'xf.sup': ['corbeille', 0], 's.prsup': ['corbeille', 0], 'ed.annuler': ['annuler', 1], 'b.annuler': ['annuler', 1], 'ed.retablir': ['annuler', 1, true], 'b.retablir': ['annuler', 1, true],
  's.preregeff': ['retour', 1], 'v.replier': ['panneau', 0], 'v.persp': ['perspective', 0], 'v.ortho': ['perspective', 1], 'w.persp': ['perspective', 0], 'z.temps': ['temps', 0],
};
const ZONES = [
  ['Fichier', 'm.fichier m.recents m.importer m.exporter'], ['Édition', 'm.edition'], ['Affichage', 'm.affichage m.camera'], ['Préréglages', 'm.plus'], ['Aide', 'm.aide'],
  ['Calibration', 'm.calib'], ['Barre du haut et espaces', 'barre onglets'], ['Découper et exporter', 'action m.trancher m.sortie'],
  ['Outils du plateau', 't.ajout t.place t.transfo t.pieces t.peindre'], ['Touches de la plaque', 'p.arc p.plaque p.nom'], ['Imprimante et filaments', 's.impr s.fil x.filament'],
  ['Traitement', 's.proc m.prereg'], ['Objets', 's.obj'], ['Repère de vue', 'v.vue'], ['Prévisualisation', 'q.vue q.outils q.info q.lect q.onglets'], ['Multi-axes', 'ma.mode'], ['Appareil', 'ap'],
];
const STATUTS = { nouvelle: 'Nouvelle', refaite: 'Redessinée', separee: 'Remplace celle d’Orca', etat: 'Change d’état', gardee: 'Gardée' };

const actuelle = (cle) => {
  const nom = cle.slice(2);
  if (cle.startsWith('c:')) return ACTUELLES.cmd[nom]?.now ?? '';
  if (cle.startsWith('g:')) return ACTUELLES.glyphs[nom] ?? '';
  if (cle.startsWith('a:')) return ACTUELLES.autres[nom] ?? '';
  return ORCA.get(nom) ?? '';
};
/* Icônes d'Orca citées par fichier : retrouvées par une commande ou un groupe qui les porte. */
const ORCA = new Map([
  ['printer_sync_not', ACTUELLES.cmd['g.synchro'].now], ['refresh', ACTUELLES.cmd['h.maj'].now], ['topbar_save', ACTUELLES.cmd['b.enreg'].now], ['menu_save', ACTUELLES.cmd['f.enreg'].now],
  ['search', ACTUELLES.cmd['s.cherche'].now], ['topbar_undo', ACTUELLES.cmd['b.annuler'].now], ['monitor_nozzle_temp', ACTUELLES.cmd['ap.temp'].now], ['filament', ''],
  ...[['param_layer_height', 'Qualité/Hauteur de couche'], ['param_wall', 'Solidité/Parois'], ['param_infill', 'Solidité/Remplissage'], ['param_shell', 'Solidité/Coques supérieures/inférieures'], ['param_support', 'Supports/Supports'], ['param_seam', 'Qualité/Couture']].map(([k, g]) => [k, ACTUELLES.groups[g].now]),
]);
const avant = (html) => (html ? `<span class="avant">${html}</span>` : '<span class="rien">aucune</span>');
const dynamique = ([id, e, miroir], cls = '') => svg(TOUS.get(id).svg, `${id} ${miroir ? 'miroir' : ''} ${cls}`, e);

/* ---- Règles ---- */
$('regles').innerHTML = [
  [DESSINS['i.modele'], 'Deux couleurs, deux rôles.', 'Gris : l’objet. Orange : ce que la commande fait ou change.'],
  [S(rect(2.5, 2.5, 13, 13)) + A('M9 2.5v13M2.5 9h13'), 'La grille d’Orca.', '18 px, trait de 1 px, bouts ronds. Les nouvelles se mêlent à celles d’Orca sans différence.'],
  [TOUS.get('verrou').svg, 'Un dessin par idée, une pièce qui bouge.', 'On n’échange plus deux dessins : l’anse se ferme, la paupière tombe, la flèche pivote.', 'verrou', 1],
  [DESSINS['v.grille'], 'Éteint gris, allumé orange.', 'Pour tout ce qui s’active, la couleur donne l’état.'],
  [TOUS.get('imprimable').svg, 'L’état se lit sans couleur ni mouvement.', 'La forme change avec l’état ; seuls les interrupteurs simples ne changent que de couleur. Les animations durent 0,2 s et respectent le réglage « mouvement réduit ».', 'imprimable', 1],
  [cubeDeux(), 'Une famille, un vocabulaire.', 'Cube : un modèle. Parallélogramme : la plaque. Flèche orange en bas à droite : entrer ou sortir.'],
].map(([d, t, x, cls = '', e = null]) => `<li>${svg(d, cls, e)}<span><b>${t}</b> ${x}</span></li>`).join('');
function cubeDeux() { return DESSINS['e.stls']; }

/* ---- Dynamiques ---- */
$('dynamiques').innerHTML = DYNAMIQUES.map((g) => `<h3>${g.titre}</h3>` + g.lot.map((d) => `
  <div class="dyn" data-mots="${d.nom} ${d.ou}" data-id="${d.id}">
    <button type="button" data-n="${d.etats.length}" aria-label="${d.nom} : état suivant">${svg(d.svg.replaceAll('"cap"', '"cap-g"').replaceAll('#cap)', '#cap-g)'), d.id, 0)}</button>
    <div><strong>${d.nom}</strong><small>${d.ou}</small></div>
    <div class="etats">${d.etats.map((n, e) => `<span class="${e ? '' : 'ici'}">${svg(d.svg.replaceAll('"cap"', `"cap-${e}"`).replaceAll('#cap)', `#cap-${e})`), d.id, e)}${n}</span>`).join('')}</div>
    <div class="dit"><div class="auj">Aujourd’hui ${d.avant.length ? d.avant.map((c) => avant(actuelle(c))).join('') : avant('')}</div><p>${d.constat}</p><p>${d.propose}</p></div>
  </div>`).join('')).join('');
$('dynamiques').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  const ico = b.firstElementChild;
  const e = (Number(ico.dataset.e) + 1) % Number(b.dataset.n);
  ico.dataset.e = e;
  b.parentElement.querySelectorAll('.etats span').forEach((s, i) => s.classList.toggle('ici', i === e));
});

/* ---- Interrupteurs ---- */
$('inter').innerHTML = INTERRUPTEURS.map((id, i) => `<button type="button" class="case" aria-pressed="${i % 2 === 0}" data-mots="${ACTUELLES.cmd[id].nom}"><span class="duo">${svg(DESSINS[id], 'inter', i % 2 ? 0 : 1)}${svg(DESSINS[id], 'inter grand', i % 2 ? 0 : 1)}</span><strong>${ACTUELLES.cmd[id].nom}</strong></button>`).join('');
$('inter').addEventListener('click', (ev) => {
  const b = ev.target.closest('button');
  if (!b) return;
  const on = b.getAttribute('aria-pressed') !== 'true';
  b.setAttribute('aria-pressed', on);
  b.querySelectorAll('.ico').forEach((i) => (i.dataset.e = on ? 1 : 0));
});

/* ---- Valeurs ---- */
$('valeurs').innerHTML = VALEURS.map((v, i) => `<div class="case valeur" data-mots="${v.nom}" data-i="${i}"><span class="duo"><span class="vif"></span><span class="fleche"></span>${v.avant ? `<small>Aujourd’hui</small>${avant(actuelle(v.avant))}` : ''}</span><span><strong>${v.nom} <small></small></strong>${v.choix
  ? `<select aria-label="${v.nom}">${v.choix.map((c, k) => `<option value="${k}"${k === v.v ? ' selected' : ''}>${c}</option>`).join('')}</select>`
  : `<input type="range" aria-label="${v.nom}" min="${v.min}" max="${v.max}" step="${v.pas}" value="${v.v}" />`}</span></div>`).join('');
const dessinerValeur = (boite) => {
  const v = VALEURS[boite.dataset.i];
  const n = Number(boite.querySelector('input,select').value);
  boite.querySelector('.vif').innerHTML = `<span style="display:flex;gap:14px;align-items:center">${svg(v.dessin(n))}<span style="--t:36px">${svg(v.dessin(n).replaceAll('v-dens', 'v-dens2').replaceAll('v-motif', 'v-motif2'))}</span></span>`;
  boite.querySelector('strong small').textContent = v.dit ? v.dit(n) : '';
};
document.querySelectorAll('.valeur').forEach(dessinerValeur);
$('valeurs').addEventListener('input', (ev) => dessinerValeur(ev.target.closest('.valeur')));

/* ---- Toutes ---- */
const dessinDe = (id) => {
  const d = DESSINS[id];
  return d?.startsWith('=') ? DESSINS[d.slice(1)] : d;
};
function fiche(cle, nom, now, source, corps, lien) {
  const statut = lien ? 'etat' : !corps ? 'gardee' : !now ? 'nouvelle' : source === 'orca' ? 'separee' : 'refaite';
  const apres = lien ? dynamique(lien) + dynamique(lien, 'grand') : corps ? svg(corps) + svg(corps, 'grand') : `<span style="margin-left:auto;--t:36px">${avant(now)}</span>`;
  const duo = corps || lien ? `${avant(now)}<span class="fleche">→</span>${apres}` : `${avant(now)}${apres}`;
  return { statut, html: `<button type="button" class="case revoir ${statut === 'gardee' ? 'garde' : ''}" aria-pressed="false" data-cle="${cle}" data-statut="${statut}" data-mots="${nom} ${cle}"><span class="duo">${duo}</span><span><strong>${nom}</strong><small>${STATUTS[statut]}${statut === 'gardee' && source === 'orca' ? ' (Orca)' : ''}</small></span></button>` };
}
const compte = {};
const bloc = (titre, fiches) => {
  fiches.forEach((x) => (compte[x.statut] = (compte[x.statut] ?? 0) + 1));
  return fiches.length ? `<div class="bloc"><h3>${titre}</h3><div class="grille">${fiches.map((x) => x.html).join('')}</div></div>` : '';
};
const groupesPar = new Map();
for (const cle of Object.keys(ACTUELLES.groups)) {
  const page = cle.slice(0, cle.indexOf('/'));
  groupesPar.set(page, [...(groupesPar.get(page) ?? []), cle]);
}
$('fixes').innerHTML =
  ZONES.map(([titre, zones]) => bloc(titre, zones.split(' ').flatMap((z) => ACTUELLES.zones[z]).filter((id) => ACTUELLES.cmd[id]).map((id) => {
    const c = ACTUELLES.cmd[id];
    return id === 'z.vitesse' ? fiche(id, c.nom, c.now, c.source, VALEURS.at(-1).dessin(1)) : fiche(id, c.nom, c.now, c.source, dessinDe(id), LIENS[id]);
  }))).join('') +
  [...groupesPar].map(([page, cles]) => bloc(`Réglages : ${page}`, cles.map((cle) => fiche(cle, ACTUELLES.groups[cle].nom, ACTUELLES.groups[cle].now, ACTUELLES.groups[cle].source, GROUPES[cle])))).join('') +
  Object.entries(AILLEURS).map(([titre, lot]) => bloc(titre, lot.map(([nom, cle, d]) => fiche(`${titre}/${nom}`, nom, cle && actuelle(cle), 'maison', d)))).join('');
const total = Object.values(compte).reduce((a, b) => a + b, 0);
$('bilan').textContent = `${total} emplacements relus. ${compte.nouvelle} reçoivent une première icône, ${compte.refaite} sont redessinées, ${compte.separee} remplacent une icône d’Orca (dessin déjà pris par une autre idée, ou trop loin de la commande), ${compte.etat} changent d’état et ${compte.gardee} gardent leur icône actuelle. Ce sont des propositions : rien n’a changé dans l’application.`;

/* ---- Réglages de la page ---- */
const choix = (id, options, valeur, appliquer) => {
  const boite = $(id);
  boite.innerHTML = options.map(([v, t]) => `<button type="button" data-v="${v}">${t}</button>`).join('');
  const poser = (v) => {
    boite.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === v));
    appliquer(v);
  };
  boite.addEventListener('click', (ev) => ev.target.dataset.v && poser(ev.target.dataset.v));
  poser(valeur);
};
let statutVu = 'tout';
const filtrer = () => {
  const q = $('cherche').value.trim().toLowerCase();
  const va = (el) => !q || el.dataset.mots.toLowerCase().includes(q);
  document.querySelectorAll('.dyn, #inter .case, #valeurs .case').forEach((el) => (el.hidden = !va(el)));
  document.querySelectorAll('#fixes .case').forEach((el) => (el.hidden = !va(el) || (statutVu !== 'tout' && el.dataset.statut !== statutVu)));
  document.querySelectorAll('.bloc').forEach((b) => (b.hidden = !b.querySelector('.case:not([hidden])')));
};
choix('tailles', [['16', '16'], ['18', '18'], ['24', '24'], ['36', '36']], '18', (v) => document.documentElement.style.setProperty('--t', `${v}px`));
choix('tri', [['tout', 'Toutes'], ['nouvelle', 'Nouvelles'], ['refaite', 'Redessinées'], ['separee', 'Remplacent Orca'], ['etat', 'Changent d’état'], ['gardee', 'Gardées']], 'tout', (v) => { statutVu = v; filtrer(); });
$('cherche').addEventListener('input', filtrer);
$('calme').addEventListener('change', (ev) => document.body.classList.toggle('calme', ev.target.checked));

/* ---- À revoir : gardé dans ce navigateur, copiable pour le renvoyer ---- */
const MEMOIRE = 'apex-refonte-icones';
const lire = () => { try { return new Set(JSON.parse(localStorage.getItem(MEMOIRE) ?? '[]')); } catch { return new Set(); } };
const marques = lire();
const montrer = () => {
  document.querySelectorAll('#fixes .case').forEach((b) => b.setAttribute('aria-pressed', marques.has(b.dataset.cle)));
  $('copier').textContent = marques.size ? `Copier la liste à revoir (${marques.size})` : 'À revoir : 0';
};
$('fixes').addEventListener('click', (ev) => {
  const cle = ev.target.closest('.case')?.dataset.cle;
  if (!cle) return;
  if (!marques.delete(cle)) marques.add(cle);
  try { localStorage.setItem(MEMOIRE, JSON.stringify([...marques])); } catch { /* navigation privée : la liste vit le temps de la page */ }
  montrer();
});
$('copier').addEventListener('click', async () => {
  if (!marques.size) return;
  const noms = [...document.querySelectorAll('#fixes .case')].filter((b) => marques.has(b.dataset.cle)).map((b) => `- ${b.querySelector('strong').textContent} (${b.dataset.cle})`);
  await navigator.clipboard.writeText(`Icônes à revoir :\n${noms.join('\n')}`);
  $('copier').textContent = 'Liste copiée';
  setTimeout(montrer, 1400);
});
montrer();
