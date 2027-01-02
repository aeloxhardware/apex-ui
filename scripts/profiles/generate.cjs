// Remplit profiles/**/*.json depuis les profils machine d'Orca Slicer (héritage résolu) + un bloc
// `apex` pour ce qu'Orca ne connaît pas. N'écrase jamais un fichier non vide sans --force.
//   node scripts/profiles/generate.cjs [--force]
const fs = require('node:fs');
const path = require('node:path');
const { buildMatcher } = require('./match.cjs');

const FORCE = process.argv.includes('--force');
const root = path.resolve(__dirname, '../../profiles');
const find = buildMatcher();

const DROP = new Set(['__file', 'type', 'instantiation', 'setting_id', 'include', 'renamed_from']);

/** Données propres à Apex que seul le catalogue (ou le constructeur) peut fournir : null = inconnu. */
function apexBlock({ manufacturer, model, trail, orca }) {
  const nozzle = orca ? parseFloat(String(orca.profile.nozzle_diameter?.[0] ?? orca.profile.nozzle_diameter)) : null;
  return {
    generated: true,
    manufacturer,
    model,
    catalog_path: trail.join('/'),
    orca_source: orca ? orca.profile.__file : null,
    axes_count: orca ? 3 : null,
    kinematics: orca ? ['X', 'Y', 'Z'] : null,
    kinematics_preview: { type: orca?.profile.printer_structure && orca.profile.printer_structure !== 'undefine' ? orca.profile.printer_structure : null, image: null },
    motherboard: null,
    motors: { X: null, Y: null, Z: null, E: null },
    drivers: { X: null, Y: null, Z: null, E: null },
    default_nozzle_profile: orca ? { diameter_mm: Number.isFinite(nozzle) ? nozzle : null, profile_id: null, length_mm: null, angle_deg: null, outer_width_mm: null } : null,
    auto_leveling: { tool: null },
    ...(orca ? { nonplanar: { max_angle_deg: null, max_distance_mm: null } } : {}),
  };
}

/**
 * Aetheris-4 : fiche tenue à la main, relue telle quelle (jamais régénérée). Depuis le 2026-12-01 c'est une machine
 * XYZAB (tête A puis B, plateau carré en Y) : décision de l'utilisateur, limites #97 et #98 du moteur.
 */
function aetheris() {
  return JSON.parse(fs.readFileSync(path.join(root, 'Aelox Hardware', 'Aetheris-4.json'), 'utf8'));
}

function build(ctx, forcedOrca) {
  if (ctx.manufacturer === 'Aelox Hardware') return aetheris();
  const orca = forcedOrca ?? find(ctx.manufacturer, ctx.model);
  const out = {};
  if (orca) {
    for (const k of Object.keys(orca.profile).sort()) {
      if (!DROP.has(k)) out[k] = orca.profile[k];
    }
    out.inherits = '';
    out.name = orca.profile.name;
  } else {
    out.name = ctx.model;
    out.printer_model = ctx.model;
  }
  out.apex = apexBlock({ ...ctx, orca });
  return out;
}

module.exports = { build, root };
if (require.main !== module) return;

let written = 0, skipped = 0, fromOrca = 0;
(function walk(dir, trail) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) { walk(full, [...trail, e.name]); continue; }
    if (!e.name.endsWith('.json')) continue;
    if (!FORCE && fs.statSync(full).size > 0) { skipped++; continue; }
    const model = e.name.slice(0, -5);
    const manufacturer = trail[0] === 'Autres fabricants' ? trail[1] : trail[0];
    const data = build({ manufacturer, model, trail });
    if (data.apex.orca_source) fromOrca++;
    fs.writeFileSync(full, JSON.stringify(data, null, 4) + '\n');
    written++;
  }
})(root, []);
console.log(`écrits ${written} (dont ${fromOrca} depuis Orca), ignorés ${skipped}`);
