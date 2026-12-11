// kubejs/server_scripts/04_reliquias.js
// Los accesorios que usa el mercado negro como base de las reliquias solo se consiguen en la tienda:
// se quitan de todo el botín (cofres, mobs, mimics, arqueología, pesca...).
// La lista es Relics.BASES del mod de la tienda, así que si se cambia allí, cambia aquí también.

const $YadRelicLootType = Java.loadClass('com.almostreliable.lootjs.core.LootType')
const $YadRelicsLoot = Java.loadClass('dev.skypoly.skyshop.Relics')

function yadRelicBases() {
  let out = []
  $YadRelicsLoot.BASES.forEach(id => {
    let s = String(id)
    if (Item.exists(s)) out.push(s)
  })
  return out
}

function yadRemoveRelicLoot(event) {
  let ids = yadRelicBases()
  if (ids.length == 0) return
  event.addTableModifier($YadRelicLootType.CHEST, $YadRelicLootType.ENTITY, $YadRelicLootType.ARCHAEOLOGY,
    $YadRelicLootType.FISHING, $YadRelicLootType.GIFT, $YadRelicLootType.VAULT, $YadRelicLootType.BLOCK,
    $YadRelicLootType.PIGLIN_BARTER, $YadRelicLootType.GENERIC, $YadRelicLootType.UNKNOWN).removeLoot(ids)
  console.info('[RELIQUIAS] ' + ids.length + ' accesorios quitados del botín (solo en el mercado negro)')
}

LootJS.modifiers(event => {
  try { yadRemoveRelicLoot(event) } catch (e) { console.error('[RELIQUIAS] ' + e) }
})
