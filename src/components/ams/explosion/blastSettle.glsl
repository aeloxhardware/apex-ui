// Rémanence du feu : chaque image se fond dans les précédentes. Sans elle, son bouillonnement ferait plus de trois éclairs par seconde
// au sens des WCAG 2.3.1.
uniform sampler2D uFresh;
uniform sampler2D uPast;
/** Part de l'image nouvelle. */
uniform float uShare;
in vec2 uv;
out vec4 color;

void main() {
  color = mix(texture(uPast, uv), texture(uFresh, uv), uShare);
}
