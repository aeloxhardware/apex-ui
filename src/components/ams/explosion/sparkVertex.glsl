// Un rectangle par volute ou par particule, orienté dans le sens de sa course (ADR 0019).
layout(location = 0) in vec4 aPlace; // centre, rayon, température
layout(location = 1) in vec4 aLook; // étirement (xy), opacité, tirage (négatif : la particule elle-même)
uniform vec4 uVue; // rectangle visible dans le repère de l'explosion : x0, y0, largeur, hauteur
out vec2 at; // le long de la course et en travers, en rayons
flat out vec2 sens;
flat out float demi; // demi-longueur de l'étirement, en rayons
flat out vec3 etat; // température, opacité, tirage

void main() {
  vec2 coin = vec2(gl_VertexID & 1, gl_VertexID >> 1) * 2.0 - 1.0;
  float longueur = length(aLook.xy);
  bool tete = aLook.w < 0.0;
  sens = longueur > 1e-5 ? aLook.xy / longueur : vec2(1.0, 0.0);
  demi = longueur / aPlace.z * (tete ? 0.5 : 1.0);
  at = coin * (tete ? vec2(demi + 5.0, 5.0) : vec2(demi + 1.0, 1.0));
  etat = vec3(aPlace.w, aLook.z, aLook.w);
  vec2 p = aPlace.xy + aPlace.z * (at.x * sens + at.y * vec2(-sens.y, sens.x));
  gl_Position = vec4((p - uVue.xy) / uVue.zw * 2.0 - 1.0, 0.0, 1.0);
}
