// Image finale de l'explosion : feu et fumée, anneau de vapeur et halo. Shader fourni par l'utilisateur (ADR 0015) ; ajouts d'Apex :
// `uPresence`, `ambre` et le tramage.
uniform sampler3D uBruit;
uniform vec3 uLumiere;
uniform vec4 uAnneau; // rayon, hauteur, épaisseur, opacité
uniform vec2 uAxe;
uniform float uReflet; // lueur du feu sur la vapeur
uniform sampler2D uImage;
uniform vec4 uVue;
uniform vec3 uBouffees[24]; // centre xy, rayon
uniform float uHalo;
uniform float uPresence; // 1 ; descend à 0 quand Apex abrège l'explosion
in vec2 uv;
out vec4 couleur;

// Anneau de vapeur : un tore aplati, vu légèrement de dessus.
// La moitié proche passe devant la fumée, l'autre derrière.
const float INCLINAISON = 0.24; // rad
void anneau(vec2 p, out vec4 devant, out vec4 derriere) {
  devant = derriere = vec4(0.0);
  vec2 cote = vec2(uAxe.y, -uAxe.x);
  float s = sin(INCLINAISON), c = cos(INCLINAISON);
  float R = uAnneau.x, w = uAnneau.z;
  float u = dot(p, cote), v = dot(p, uAxe) - uAnneau.y;
  float portee = 2.4 * w / s;
  if (abs(length(vec2(u, v / s)) - R) > portee + 5.0 * w) return;

  const int PAS = 48;
  vec3 L = vec3(dot(uLumiere.xy, cote), dot(uLumiere.xy, uAxe), uLumiere.z);
  float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  for (int i = 0; i < PAS; i++) {
    float z = -v * c / s + portee * (1.0 - 2.0 * (float(i) + grain) / float(PAS));
    float y = v * c + z * s, zz = z * c - v * s;
    float rho = length(vec2(u, zz));
    vec2 sens = vec2(u, zz) / max(rho, 1e-3);
    float a = (rho - R) / w, b = y / w;
    float etire = a < 0.0 ? a * 0.42 : a; // traîne vers l'intérieur, front net vers l'extérieur
    vec3 q = vec3(sens * (0.8 + 1.4 * (rho - R)), y * 1.6);
    float n = texture(uBruit, q * 1.7).r * 0.6 + texture(uBruit, q * 4.6 + 0.4).r * 0.4;
    float d = smoothstep(0.0, 0.7, 1.0 - 0.55 * (etire * etire + b * b) - 1.15 * n);
    if (d <= 0.0) continue;
    float al = 1.0 - exp(-d * uAnneau.w * 2.0 * portee / (float(PAS) * w) * 0.75);
    float jour = dot(normalize(vec3(sens.x * a, b, sens.y * a) + 1e-3), L) * 0.5 + 0.5;
    vec3 teinte = mix(vec3(0.46, 0.49, 0.55), vec3(1.0), smoothstep(0.15, 0.8, jour - 0.35 * n));
    teinte = mix(teinte, vec3(1.0, 0.72, 0.42), uReflet * (a < 0.0 ? 1.0 : 0.5));
    if (zz > 0.0) devant += (1.0 - devant.a) * vec4(teinte, 1.0) * al;
    else derriere += (1.0 - derriere.a) * vec4(teinte, 1.0) * al;
  }
}

vec3 lineaire(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(0.04045, c)); }
vec3 ecran(vec3 c) { return mix(12.92 * c, 1.055 * pow(max(c, 1e-5), vec3(1.0 / 2.4)) - 0.055, step(0.0031308, c)); }

// Le rouge saturé au sens des WCAG 2.3.1 devient ambre : le reste du feu garde ses couleurs
vec3 ambre(vec3 c) {
  vec3 l = lineaire(c);
  float vif = smoothstep(0.02, 0.05, l.r - l.g - l.b);
  l += vec3(-0.16, 0.22, 0.03) * 0.96 * max(0.0, l.r - 3.7 * (l.g + l.b)) * vif;
  return ecran(l);
}

void main() {
  vec4 e = texture(uImage, uv);
  if (e.a > 0.0) e.rgb = ambre(e.rgb / e.a) * e.a;
  if (uAnneau.w > 0.0) {
    vec4 devant, derriere;
    anneau(uVue.xy + uv * uVue.zw, devant, derriere);
    e += (1.0 - e.a) * derriere;
    e = devant + (1.0 - devant.a) * e;
  }
  // Halo mesuré sur la vidéo : il décroît avec la distance au contour de la boule de feu
  float h = 0.0;
  if (uHalo > 0.0) {
    vec2 p = uVue.xy + uv * uVue.zw;
    float d = 1e3;
    for (int i = 0; i < 24; i++) d = min(d, length(p - uBouffees[i].xy) - uBouffees[i].z);
    h = min(0.05 * uHalo / (max(d, 0.0) + 0.058), 0.95);
  }
  vec3 teinte = mix(vec3(1.0, 0.52, 0.2), vec3(1.0, 0.75, 0.32), smoothstep(0.3, 0.8, h));
  couleur = (e + (1.0 - e.a) * vec4(teinte * h, h)) * uPresence;
  // Tramage : sans lui, le halo dessine des cercles sur le gris de l'interface
  float trame = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
  couleur += (trame - 0.5) / 255.0 * step(0.002, couleur.a);
}
