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

// ---------------------------------------------------------------------------
//  Permiso de armas: receta, y solo "fabricante" (George) puede craftearlo.
//  Si lo craftea otro, el permiso desaparece y se le devuelven los materiales.
// ---------------------------------------------------------------------------
const EV_RECETA_PERMISO = ['create:empty_schematic', 'minecraft:gunpowder', 'minecraft:iron_ingot']

ServerEvents.recipes(event => {
  event.shapeless('kubejs:permiso_armas', EV_RECETA_PERMISO).id('kubejs:permiso_armas')
})

function evEsPermisoServer(stack) {
  return stack != null && !stack.isEmpty() && String(stack.getId()) == 'kubejs:permiso_armas'
}

function evQuitarPermisoFabricado(server, nombre) {
  let p = server.getPlayerList().getPlayerByName(nombre)
  if (p == null) return
  let menu = p.containerMenu
  let enMano = menu.getCarried()
  if (evEsPermisoServer(enMano)) {
    enMano.shrink(1)
  } else {
    let inv = p.getInventory()
    for (let i = 0; i < inv.getContainerSize(); i++) {
      if (evEsPermisoServer(inv.getItem(i))) {
        inv.getItem(i).shrink(1)
        break
      }
    }
  }
  menu.broadcastChanges()
  EV_RECETA_PERMISO.forEach(id => p.give(id))
  p.tell(Text.red('Solo Jorge puede fabricar el Permiso de armas. Te he devuelto los materiales.'))
}

// Con shift+clic el objeto llega vacío al evento: entonces se mira la mesa,
// que en ese momento aún tiene los materiales de la receta.
function evMesaTieneReceta(inv) {
  if (inv == null) return false
  let faltan = EV_RECETA_PERMISO.slice()
  for (let i = 0; i < inv.getSlots(); i++) {
    let s = inv.getStackInSlot(i)
    if (s.isEmpty()) continue
    let k = faltan.indexOf(String(s.getId()))
    if (k < 0) return false
    faltan.splice(k, 1)
  }
  return faltan.length == 0
}

ItemEvents.crafted(event => {
  let item = event.item
  if (!evEsPermisoServer(item) && !(item.isEmpty() && evMesaTieneReceta(event.inventory))) return
  let player = event.player
  let nombre = String(player.username)
  if (nombre == global.EVENTOS.permisoArmas.fabricante) return
  let server = event.server
  server.scheduleInTicks(1, () => evQuitarPermisoFabricado(server, nombre))
})
