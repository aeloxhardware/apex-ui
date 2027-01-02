// Lit un fichier texte dans un app.asar empaqueté (en-tête JSON puis contenus à la suite) : sert à contrôler ce que
// l'application LIVRÉE contient vraiment, et non ce que le dépôt contient. Rend null si le fichier n'y est pas.
const fs = require('node:fs');

function readExact(fd, size, position) {
  const buffer = Buffer.alloc(size);
  fs.readSync(fd, buffer, 0, size, position);
  return buffer;
}

function readAsarText(asarFile, innerPath) {
  const fd = fs.openSync(asarFile, 'r');
  try {
    const sizes = readExact(fd, 16, 0);
    const header = JSON.parse(readExact(fd, sizes.readUInt32LE(12), 16).toString('utf8'));
    const node = innerPath.split('/').reduce((n, key) => n?.files?.[key], header);
    if (!node || node.offset === undefined) return null;
    return readExact(fd, node.size, 8 + sizes.readUInt32LE(4) + Number(node.offset)).toString('utf8');
  } finally {
    fs.closeSync(fd);
  }
}

module.exports = { readAsarText };
