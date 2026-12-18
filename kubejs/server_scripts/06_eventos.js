// kubejs/server_scripts/06_eventos.js
// Parte de servidor de los eventos de temporada. La lista de eventos (y qué está
// activo) está en startup_scripts/eventos.js.

// ---------------------------------------------------------------------------
//  Mensaje al entrar con los eventos activos
// ---------------------------------------------------------------------------
const $EvShopState = Java.loadClass('dev.skypoly.skyshop.ShopState')

PlayerEvents.loggedIn(event => {
  let eventos = global.EVENTOS || {}
  let lista = Object.keys(eventos).filter(k => eventos[k].activo).map(k => eventos[k])
  // evento de armas de la tienda (se enciende/apaga con /skyshop evento armas on|off)
  if ($EvShopState.get(event.server).gunEvent) {
    lista.push({
      titulo: 'Armas con rareza (¡tiempo limitado!)',
      texto: 'Armas de Scorched Guns con propiedades y encantamientos en la tienda (/shop)'
    })
  }
  lista.push({
    titulo: '¡Nueva profesión: Custom!',
    texto: 'Móntate tu propia clase con puntos, pasivas y una maldición (/profesion)'
  })
  // las máquinas de gacha de la tienda están siempre
  lista.push({
    titulo: '¡Máquinas de gacha!',
    texto: '¡Visita la tienda (/shop) para verlas!!'
  })
  if (lista.length == 0) return
  let player = event.player
  player.tell(Text.gold(' ---- Eventos activos ----').bold())
  lista.forEach(e => {
    player.tell(Text.yellow(e.titulo).bold())
    player.tell(Text.white(' ' + e.texto))
  })
})
