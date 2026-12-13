// kubejs/server_scripts/06_eventos.js
// Parte de servidor de los eventos de temporada. La lista de eventos (y qué está
// activo) está en startup_scripts/eventos.js.

// ---------------------------------------------------------------------------
//  Mensaje al entrar con los eventos activos
// ---------------------------------------------------------------------------
PlayerEvents.loggedIn(event => {
  let eventos = global.EVENTOS
  if (!eventos) return
  let activos = Object.keys(eventos).filter(k => eventos[k].activo)
  if (activos.length == 0) return
  let player = event.player
  player.tell(Text.gold(' ---- Eventos activos ----').bold())
  activos.forEach(k => {
    player.tell(Text.yellow(eventos[k].titulo + ':'))
    player.tell(Text.gray(' ' + eventos[k].texto).italic())
  })
})
