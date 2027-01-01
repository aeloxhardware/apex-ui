// Particules incandescentes et leurs traînées de fumée (ADR 0019). La fumée a les teintes et la lumière de blastVolume.glsl ; le feu
// évite le rouge saturé au sens des WCAG 2.3.1.
uniform sampler3D uBruit;
uniform vec3 uLumiere;
uniform float uPresence;
in vec2 at;
flat in vec2 sens;
flat in float demi;
flat in vec3 etat;
out vec4 couleur;

vec3 feu(float t) {
  vec3 c = mix(vec3(0.0), vec3(0.62, 0.34, 0.10), smoothstep(0.10, 0.30, t));
  c = mix(c, vec3(1.0, 0.55, 0.15), smoothstep(0.28, 0.50, t));
  c = mix(c, vec3(1.0, 0.82, 0.42), smoothstep(0.48, 0.70, t));
  return mix(c, vec3(1.0, 1.0, 0.95), smoothstep(0.68, 0.92, t));
}

vec4 particule() {
  float d = length(vec2(max(abs(at.x) - demi, 0.0), at.y));
  float coeur = 1.0 - smoothstep(0.55, 1.15, d);
  float lueur = 0.3 * exp(-1.1 * d) * (1.0 - smoothstep(3.0, 5.0, d));
  return vec4(feu(etat.x) * max(coeur, lueur), max(coeur, 0.5 * lueur)) * etat.y;
}

vec4 volute() {
  vec2 e = vec2(at.x / (demi + 1.0), at.y);
  float r2 = dot(e, e);
  if (r2 >= 1.0) return vec4(0.0);
  vec3 q = vec3(at * 0.16, 0.0) + etat.z * vec3(7.3, 3.1, 5.7);
  float n = texture(uBruit, q).r * 0.65 + texture(uBruit, q * 2.6 + 0.4).r * 0.35;
  float a = smoothstep(0.0, 0.6, 1.0 - r2 - 0.8 * n) * etat.y;
  vec2 bosse = e.x * sens + e.y * vec2(-sens.y, sens.x);
  float jour = clamp(dot(vec3(bosse, sqrt(1.0 - r2)), uLumiere) * 0.6 + 0.4 - 0.3 * n, 0.0, 1.0);
  vec3 fumee = vec3(0.50, 0.475, 0.485) * jour + vec3(0.088, 0.082, 0.09);
  return vec4(min(fumee * (1.0 - 0.8 * smoothstep(0.15, 0.4, etat.x)) + feu(etat.x), 1.0), 1.0) * a;
}

void main() {
  couleur = (etat.z < 0.0 ? particule() : volute()) * uPresence;
}
