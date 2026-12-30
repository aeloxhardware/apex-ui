// Interface filmée par elle-même, pour que sa déformation reste vivante pendant l'explosion d'une bobine (ADR 0015). Seule la page
// d'Apex peut le demander, à la suite d'un geste, et elle ne reçoit que sa propre image : ni l'écran, ni une autre fenêtre, ni le son.

/** `isApexPage(frame)` : vrai pour la page principale d'une fenêtre d'Apex. */
function allowLiveUi(session, isApexPage) {
  session.setDisplayMediaRequestHandler(({ frame, userGesture }, answer) => {
    answer(userGesture && frame && isApexPage(frame) ? { video: frame } : {});
  });
}

module.exports = { allowLiveUi };
