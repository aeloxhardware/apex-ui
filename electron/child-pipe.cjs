'use strict';
// Tube nommé (socket Unix hors Windows) vers un processus d'affichage à part (splash, rideau) : une ligne JSON par
// message. Ouvert AVANT le lancement de l'enfant ; les messages envoyés avant sa connexion sont gardés puis livrés.
// Pas stdin : Electron le voit fermé dès le départ sous Windows. Fermer le tube (`dispose`) fait aussi fermer l'enfant.
const path = require('node:path');
const os = require('node:os');
const net = require('node:net');

let opened = 0;

function openChildPipe(kind) {
  opened += 1;
  const name = `apex-${kind}-${process.pid}-${Date.now()}-${opened}`;
  const pipePath = process.platform === 'win32' ? `\\\\.\\pipe\\${name}` : path.join(os.tmpdir(), `${name}.sock`);
  const queue = [];
  let socket = null;
  const server = net.createServer((connection) => {
    socket = connection;
    connection.on('error', () => undefined);
    for (const line of queue.splice(0)) connection.write(line);
  });
  server.on('error', () => undefined);
  server.listen(pipePath);
  const send = (message) => {
    const line = `${JSON.stringify(message)}\n`;
    if (socket?.writable) socket.write(line);
    else if (!socket) queue.push(line);
  };
  const dispose = () => {
    try {
      socket?.destroy();
      server.close();
    } catch {
      /* déjà fermé */
    }
  };
  return { path: pipePath, send, dispose };
}

module.exports = { openChildPipe };
