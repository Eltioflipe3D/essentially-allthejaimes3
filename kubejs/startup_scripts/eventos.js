// kubejs/startup_scripts/eventos.js
// ============================================================================
//  EVENTOS DE TEMPORADA
//  Para activar o quitar un evento cambia "activo" a true/false y reinicia el
//  juego/servidor (los scripts de arranque no se recargan con /reload).
//  El mensaje de "Eventos activos" que sale al entrar se genera con esta lista
//  (server_scripts/06_eventos.js), así que basta con tocar este archivo.
// ============================================================================

global.EVENTOS = {
  permisoArmas: {
    activo: true,
    titulo: 'Permiso de armas',
    texto: '¡Para disparar necesitas un permiso de armas, pídeselo a Jorge! Solo él puede dártelo',
    fabricante: 'George' // único jugador que puede craftear el permiso
  }
}

// ---------------------------------------------------------------------------
//  Objetos de los eventos (se registran siempre, aunque el evento esté apagado,
//  para que no desaparezcan de los inventarios al cambiar de temporada).
// ---------------------------------------------------------------------------
StartupEvents.registry('item', event => {
  event.create('permiso_armas')
    .displayName(Text.of('Permiso de armas - Jorge'))
    .texture('create:item/schematic')
    .unstackable()
    .rarity('rare')
})

// ---------------------------------------------------------------------------
//  Permiso de armas: sin el permiso en el inventario o en una mochila no se
//  puede disparar ningún arma del Scorched Guns. Los jugadores en creativo no
//  se ven afectados.
// ---------------------------------------------------------------------------
const $EvGunFirePre = Java.loadClass('top.ribs.scguns.event.GunFireEvent$Pre')
const $EvBackpacks = Java.loadClass('net.p3pp3rf1y.sophisticatedbackpacks.util.PlayerInventoryProvider')
const $EvBackpackWrapper = Java.loadClass('net.p3pp3rf1y.sophisticatedbackpacks.backpack.wrapper.BackpackWrapper')
const EV_PERMISO = 'kubejs:permiso_armas'

function evEsPermiso(stack) {
  return stack != null && !stack.isEmpty() && String(stack.getId()) == EV_PERMISO
}

function evPermisoEnInventario(player) {
  let inv = player.getInventory()
  for (let i = 0; i < inv.getContainerSize(); i++) {
    if (evEsPermiso(inv.getItem(i))) return true
  }
  return false
}

// Mira dentro de todas las mochilas que lleva encima (inventario y hueco de la espalda).
function evPermisoEnMochilas(player) {
  let encontrado = false
  $EvBackpacks.get().runOnBackpacks(player, (mochila, handler, id, slot) => {
    let inv = $EvBackpackWrapper.fromStack(mochila).getInventoryHandler()
    for (let i = 0; i < inv.getSlots(); i++) {
      if (evEsPermiso(inv.getStackInSlot(i))) {
        encontrado = true
        break
      }
    }
    return encontrado
  })
  return encontrado
}

function evLlevaMochila(player) {
  let alguna = false
  $EvBackpacks.get().runOnBackpacks(player, (mochila, handler, id, slot) => {
    alguna = true
    return true
  })
  return alguna
}

function evAlDisparar(event) {
  if (!global.EVENTOS.permisoArmas.activo) return
  let player = event.getEntity()
  if (player == null || player.isCreative() || player.isSpectator()) return
  if (evPermisoEnInventario(player)) return
  if (event.isClient()) {
    // El cliente no ve qué hay dentro de las mochilas: si lleva alguna, decide el servidor.
    if (evLlevaMochila(player)) return
  } else if (evPermisoEnMochilas(player)) {
    return
  }
  player.displayClientMessage(Text.red('Necesitas el Permiso de armas para disparar. ¡Pídeselo a Jorge!'), true)
  event.setCanceled(true)
}

NativeEvents.onEvent($EvGunFirePre, event => evAlDisparar(event))
