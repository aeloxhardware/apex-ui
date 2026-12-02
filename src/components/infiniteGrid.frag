// Fond « grille infinie » (voir DigitalStorm.tsx, prop `fragment`) : un espace 3D sans limite, avec un sol et un
// plafond quadrillés qui s'estompent peu à peu vers l'horizon. Même rendu que la grille du Viewport3D : fond plat
// #33373f (celui de la page derrière le viewport, cf. Index.tsx), aucun éclairage ajouté, traits de la couleur des
// traits principaux de la grille du viewport (viewportGrid.ts, uMajorColor), fondus sur le fond par transparence.
// Tous les traits ont la même épaisseur (environ un pixel) et la même teinte : pas de graduations.
// Image FIXE (le fond n'est dessiné qu'une fois, cf. `animated`) ; uTime n'est pas utilisé.
// Pas de parois latérales : seulement le sol et le plafond.
//
// Photosensibilité (WCAG 2.3.1) : image fixe, rien ne bouge ni ne clignote.
precision highp float;
uniform vec2 uRes;
uniform float uTime;
uniform float uPower;

const float HEIGHT = 1.3; // distance de la caméra au sol et au plafond
const float FOCAL = 1.5; // plus grand = champ plus étroit
const float CELL = 0.4; // côté d'un carreau
const vec3 BACKGROUND = vec3(0.2, 0.2157, 0.2471); // #33373f
const vec3 LINE = vec3(0.90, 0.94, 1.00); // uMajorColor du viewport
const float LINE_ALPHA = 0.6; // opacité d'un trait de face (le viewport : 0,75 pour un trait principal, 0,2 pour un fin)

// Trait d'une grille de pas `cell` : 1 sur le trait, 0 ailleurs, adouci sur `width` (largeur d'un pixel projeté).
float gridLine(float coord, float cell, float width) {
  float d = abs(fract(coord / cell - 0.5) - 0.5) * cell;
  float line = 1.0 - smoothstep(0.0, max(width, 1e-4), d);
  // Quand le trait devient plus fin qu'un pixel il se fond dans le fond au lieu de scintiller.
  return line * (1.0 - smoothstep(0.25 * cell, 0.6 * cell, width));
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uRes) / (0.5 * uRes.y);
  vec3 dir = normalize(vec3(uv.x, uv.y, FOCAL));
  float px = 2.0 / (uRes.y * FOCAL); // taille angulaire d'un pixel

  float alpha = 0.0;
  float ay = abs(dir.y);
  if (ay > 1e-4) {
    float t = HEIGHT / ay; // distance jusqu'au sol (dir.y < 0) ou au plafond (dir.y > 0)
    vec2 p = dir.xz * t;
    float wx = t * px; // empreinte d'un pixel en largeur
    float wz = min(t * t * px / HEIGHT, 4.0 * CELL); // en profondeur, elle s'étire vers l'horizon
    float line = max(gridLine(p.x, CELL, wx), gridLine(p.y, CELL, wz));
    // Estompage vers l'horizon : décroissance avec la distance, et fondu du dernier degré avant la ligne d'horizon.
    alpha = line * LINE_ALPHA * exp(-t * 0.1) * smoothstep(0.0, 0.07, ay);
  }
  gl_FragColor = vec4(mix(BACKGROUND, LINE, alpha) * uPower, 1.0);
}
