// Feu et fumée, par lancer de rayons dans la grille de blastGrid.ts. Shader fourni par l'utilisateur, réglé à l'image et repris tel
// quel : ne pas le simplifier (ADR 0015).
uniform sampler3D uMatiere, uDerive, uBruit;
uniform vec3 uMin, uMax, uLumiere;
uniform vec4 uVue; // rectangle visible dans le repère de l'explosion : x0, y0, largeur, hauteur
uniform float uPas;
in vec2 uv;
out vec4 couleur;

const mat3 TOUR = mat3(0.0, 0.8, 0.6, -0.8, 0.36, -0.48, -0.6, -0.48, 0.64);

struct Point { float d, chaud, lumiere, vieux, creux; };

Point lire(vec3 p, bool fin) {
  vec3 c = (p - uMin) / (uMax - uMin);
  vec4 m = texture(uMatiere, c);
  Point r = Point(-1.0, m.g, m.b, m.a, 0.0);
  if (m.r < 0.01) return r;
  vec3 q = p - texture(uDerive, c).xyz;
  // Bosses de plus en plus petites : l'aspect chou-fleur
  float a = texture(uBruit, q * 1.75).r;
  float b = texture(uBruit, TOUR * q * 4.3 + 0.37).r;
  r.creux = a * 0.66 + b * 0.34;
  if (fin) r.creux += (texture(uBruit, TOUR * TOUR * q * 9.5 + 0.71).r - 0.35) * 0.16;
  float usure = mix(0.78, 1.15, r.vieux);
  r.d = m.r - 0.04 - usure * r.creux - 0.35 * r.vieux * texture(uBruit, q * 1.7 + 0.2).g;
  return r;
}

vec3 feu(float t) {
  vec3 c = mix(vec3(0.0), vec3(0.30, 0.045, 0.01), smoothstep(0.24, 0.34, t));
  c = mix(c, vec3(0.90, 0.30, 0.05), smoothstep(0.32, 0.45, t));
  c = mix(c, vec3(1.0, 0.62, 0.16), smoothstep(0.44, 0.57, t));
  c = mix(c, vec3(1.0, 0.89, 0.48), smoothstep(0.56, 0.70, t));
  return mix(c, vec3(1.0, 1.0, 0.97), smoothstep(0.68, 0.86, t));
}

void main() {
  vec2 xy = uVue.xy + uv * uVue.zw;
  couleur = vec4(0.0);
  if (any(lessThan(xy, uMin.xy)) || any(greaterThan(xy, uMax.xy))) return;

  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  float z = uMax.z - uPas * grain;
  bool dedans = false;
  vec3 rgb = vec3(0.0);
  float reste = 1.0;

  for (int i = 0; i < 160 && z > uMin.z && reste > 0.02; i++) {
    vec3 p = vec3(xy, z);
    Point s = lire(p, true);
    if (s.d <= 0.0) {
      dedans = false;
      z -= s.d < -0.5 ? uPas * 2.0 : uPas;
      continue;
    }
    if (!dedans) { // surface franchie : on revient dessus précisément
      dedans = true;
      float haut = z + uPas, bas = z;
      for (int k = 0; k < 4; k++) {
        float m = 0.5 * (haut + bas);
        if (lire(vec3(xy, m), true).d > 0.0) bas = m; else haut = m;
      }
      z = bas - uPas * 0.12;
      p.z = z;
      s = lire(p, true);
    }
    // Fumée jeune : compacte. Fumée vieille : diffuse.
    float bord = mix(0.05, 0.5, smoothstep(0.0, 0.6, s.vieux));
    float dense = smoothstep(0.0, bord, s.d) * mix(130.0, 14.0, sqrt(s.vieux));
    float a = 1.0 - exp(-dense * uPas);

    Point v1 = lire(p + uLumiere * 0.012, true);
    float d1 = v1.d;
    float d2 = lire(p + uLumiere * 0.035, false).d;
    float face = exp(-5.0 * max(d1, 0.0) - 5.0 * max(d2, 0.0));
    float relief = clamp(0.55 + (v1.creux - s.creux) * 2.6, 0.0, 1.0);
    // Lecture légèrement brouillée : efface les marches de la grille dans les ombres
    vec3 flou = vec3(texture(uBruit, p * 5.0).g, texture(uBruit, p * 5.0 + 0.33).g, texture(uBruit, p * 5.0 + 0.66).g) - 0.5;
    s.lumiere = texture(uMatiere, (p - uMin) / (uMax - uMin) + (flou * 3.0 + uLumiere * 0.7) / vec3(textureSize(uMatiere, 0))).b;
    float soleil = s.lumiere * mix(face * mix(0.35, 1.0, relief), 0.75, s.vieux);
    float ciel = mix(1.0 - smoothstep(0.1, 0.75, s.creux) * 0.85, 1.0, s.vieux) * (0.45 + 0.55 * s.lumiere);
    vec3 fumee = vec3(0.50, 0.475, 0.485) * soleil + vec3(0.088, 0.082, 0.09) * ciel;

    // La croûte refroidit d'abord sur les bosses ; le feu reste visible dans les creux
    float nappe = texture(uBruit, p * 1.9 + 0.5).g;
    float t = s.chaud * (0.3 + 1.15 * smoothstep(0.08, 0.6, s.creux) + 0.45 * nappe) + 0.35 * smoothstep(0.72, 0.9, s.chaud);
    vec3 f = feu(t);
    vec3 c = fumee * (1.0 - 0.85 * smoothstep(0.22, 0.4, t)) + f;

    rgb += reste * a * min(c, 1.0);
    reste *= 1.0 - a;
    z -= uPas;
  }
  float a = 1.0 - reste;
  couleur = a > 0.97 ? vec4(rgb / a, 1.0) : vec4(rgb, a);
}
