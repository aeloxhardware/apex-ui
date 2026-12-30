// Interface aspirée en ligne droite vers le bord où la bobine sort, puis relâchée d'un coup sec. Déformation de la simulation fournie
// par l'utilisateur (ADR 0015), appliquée à l'image de la fenêtre. Repère : pixels de la fenêtre, y vers le bas.
uniform vec2 uWindow;
/** Part du plafonnement des contrastes (0 à 1). */
uniform float uCalm;
uniform vec2 uCenter;
/** Portée de la déformation (px), plus grande le long du bord que vers l'intérieur. */
uniform vec2 uReach;
uniform float uForce;
/** Image de la fenêtre, première ligne en haut : photo (bleu, vert, rouge) ou film (rouge, vert, bleu). */
uniform sampler2D uShot;
uniform bool uFilmed;
/** Bobine avalée : centre et taille (px), puis angle et opacité. */
uniform vec4 uSpoolBox;
uniform vec2 uSpoolTurn;
uniform sampler2D uSprite;
in vec2 uv;
out vec4 color;

vec2 source(vec2 at) {
  vec2 d = at - uCenter;
  // Au-delà de 7, l'image se replierait sur elle-même.
  float pinch = uForce > 0.0 ? uForce * 5.0 : uForce * 0.8;
  float far = length(d / uReach);
  // La traîne de l'exponentielle ferait frémir les textes de toute la fenêtre : elle s'annule à 5 portées, assez doucement pour ne rien replier.
  float fade = 1.0 - smoothstep(2.0, 5.0, far);
  return uCenter + d * (1.0 + pinch * exp(-far) * fade);
}

vec3 decode(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 encode(vec3 c) { return mix(12.92 * c, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

vec3 inOrder(vec3 c) { return uFilmed ? c : c.bgr; }
float light(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

/** Fond des abords (lumière linéaire) : le plus sombre ou le plus clair des points voisins, selon ce qui domine nettement. */
vec3 ground(vec2 from) {
  vec3 dark = vec3(1), bright = vec3(0);
  float mean = 0.0;
  for (int i = 0; i < 16; i++) {
    vec2 step = vec2(i % 4, i / 4) - 1.5;
    vec3 c = decode(inOrder(textureLod(uShot, (from + vec2(13.0 * step.x + 3.0 * step.y, 7.0 * step.y)) / uWindow, 0.0).rgb));
    mean += light(c) / 16.0;
    if (light(c) < light(dark)) dark = c;
    if (light(c) > light(bright)) bright = c;
  }
  return mean - light(dark) <= 3.0 * (light(bright) - mean) ? dark : bright;
}

/**
 * Des textes clairs qui balaient un fond sombre feraient des éclairs (WCAG 2.3.1 : écart de luminance de 0,1). Tant que l'interface
 * bouge, chaque point s'écarte donc au plus de `LIMIT` de son fond : les textes grisent, tout le reste garde son aspect.
 */
vec3 calmed(vec3 shown, vec2 from, float share) {
  const float LIMIT = 0.05;
  vec3 base = ground(from), gap = decode(shown) - base;
  return encode(max(base + gap * mix(1.0, min(1.0, LIMIT / max(abs(light(gap)), 1e-4)), share), 0.0));
}

vec4 spoolAt(vec2 at) {
  vec2 d = at - uSpoolBox.xy;
  float c = cos(uSpoolTurn.x), s = sin(uSpoolTurn.x);
  vec2 place = vec2(c * d.x + s * d.y, -s * d.x + c * d.y) / uSpoolBox.zw + 0.5;
  if (uSpoolTurn.y <= 0.0 || any(lessThan(place, vec2(0))) || any(greaterThan(place, vec2(1)))) return vec4(0);
  return texture(uSprite, place) * uSpoolTurn.y;
}

void main() {
  vec2 at = vec2(uv.x, 1.0 - uv.y) * uWindow;
  vec2 from = source(at);
  // Loin du centre rien ne bouge : la vraie interface reste visible, vivante.
  float seen = smoothstep(0.1, 0.7, length(from - at));
  vec4 spool = spoolAt(from);
  vec3 shown = inOrder(texture(uShot, from / uWindow).rgb);
  float share = uCalm * (1.0 - smoothstep(4.0, 5.0, length((at - uCenter) / uReach)));
  if (share > 0.002) {
    shown = calmed(shown, from, share);
    seen = max(seen, smoothstep(0.0, 0.02, share));
  }
  color = spool + (1.0 - spool.a) * vec4(shown, 1.0) * seen;
}
