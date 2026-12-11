// kubejs/server_scripts/03_baneados.js
// Objetos prohibidos en el pack:
//  - Se quitan sus recetas.
//  - Se quitan de todo el botín (cofres, mobs, arqueología, pesca, intercambios con piglins...).
//  - Si alguien lo tiene o lo consigue igualmente (botín de otro mod, comandos), desaparece:
//    al entrar al mundo se revisa el inventario entero, y después cada vez que entra uno.
//  - Se ocultan de JEI/EMI en client_scripts/baneados.js (misma lista).
// Los jugadores en creativo no se ven afectados.

const YAD_BANNED = [
  'artifacts:eternal_steak',   // comida infinita
  'relics:infinity_ham'        // comida infinita (en versiones antiguas de Relics; si no existe, se ignora)
]

const $YadBanLootType = Java.loadClass('com.almostreliable.lootjs.core.LootType')

function yadBannedList() {
  return YAD_BANNED.filter(id => Item.exists(id))
}

ServerEvents.recipes(event => {
  yadBannedList().forEach(id => event.remove({ output: id }))
})

function yadBanLoot(event) {
  let ids = yadBannedList()
  if (ids.length == 0) return
  event.addTableModifier($YadBanLootType.CHEST, $YadBanLootType.ENTITY, $YadBanLootType.ARCHAEOLOGY, $YadBanLootType.FISHING,
    $YadBanLootType.GIFT, $YadBanLootType.VAULT, $YadBanLootType.BLOCK, $YadBanLootType.PIGLIN_BARTER, $YadBanLootType.GENERIC,
    $YadBanLootType.UNKNOWN).removeLoot(ids)
}

LootJS.modifiers(event => {
  try { yadBanLoot(event) } catch (e) { console.warn('[BANEADOS] no pude quitarlos del botín: ' + e) }
})

function yadIsBanned(stack) {
  if (!stack || stack.isEmpty()) return false
  return YAD_BANNED.indexOf(String(stack.getId())) >= 0
}

// Barre el inventario entero (incluye armadura y mano secundaria).
function yadSweepInventory(player) {
  if (player.isCreative()) return
  let inv = player.inventory
  let removed = 0
  for (let i = 0; i < inv.getContainerSize(); i++) {
    let st = inv.getItem(i)
    if (yadIsBanned(st)) {
      removed += st.getCount()
      st.setCount(0)
    }
  }
  if (removed > 0) {
    inv.setChanged()
    player.tell(Text.of('Se han eliminado ' + removed + ' objeto(s) prohibido(s) de tu inventario.').gray())
  }
}

PlayerEvents.loggedIn(event => {
  try { yadSweepInventory(event.player) } catch (e) { console.warn('[BANEADOS] ' + e) }
})

// Red de seguridad: si entra uno en el inventario, desaparece.
function yadBanPurge(event) {
  let st = event.item
  if (!st || st.isEmpty()) return
  st.setCount(0)
  event.player.setStatusMessage(Text.of('Ese objeto está prohibido en este mundo.').gray())
}

YAD_BANNED.forEach(id => {
  if (!Item.exists(id)) return
  PlayerEvents.inventoryChanged(id, event => {
    if (event.player.isCreative()) return
    try { yadBanPurge(event) } catch (e) { console.warn('[BANEADOS] ' + e) }
  })
})
