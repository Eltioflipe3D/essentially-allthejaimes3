// kubejs/server_scripts/07_profesiones.js
// Recetas de las profesiones. Quién puede fabricar cada cosa lo decide el mod de la
// tienda (config/skyshop/professions.json), no estas recetas.

const $PrProf = Java.loadClass('dev.skypoly.skyshop.prof.Prof')

// Las armas se hacen a mano: fuera sus recetas de las máquinas de Create. La munición sí se puede.
const PR_CREATE = ['create:sequenced_assembly', 'create:deploying', 'create:mixing', 'create:mechanical_crafting']

function prArmas() {
  let out = []
  Ingredient.of('@scguns').itemIds.forEach(id => {
    if ($PrProf.isGun(Item.of(id).item)) out.push(String(id))
  })
  return out
}

ServerEvents.recipes(event => {
  // Permisos: plano vacío de Create + algo de la profesión
  event.shapeless('kubejs:permiso_armas', ['create:empty_schematic', 'minecraft:gunpowder', 'minecraft:iron_ingot']).id('kubejs:permiso_armas')
  event.shapeless('kubejs:permiso_minero_digital', ['create:empty_schematic', 'mekanism:basic_control_circuit', 'mekanism:ingot_osmium']).id('kubejs:permiso_minero_digital')
  event.shapeless('kubejs:permiso_magia', ['create:empty_schematic', 'irons_spellbooks:arcane_essence', 'ars_nouveau:source_gem']).id('kubejs:permiso_magia')
  event.shapeless('kubejs:permiso_espacial', ['create:empty_schematic', 'minecraft:firework_rocket', 'ad_astra:steel_ingot']).id('kubejs:permiso_espacial')
  event.shapeless('kubejs:decreto_profundidad', ['create:empty_schematic', 'minecraft:deepslate', 'minecraft:diamond']).id('kubejs:decreto_profundidad')

  // Minero digital: 3 antimaterias en la fila de arriba; el resto, como el original
  event.remove({ output: 'mekanism:digital_miner' })
  event.shaped('mekanism:digital_miner', ['PPP', 'SRS', 'TXT'], {
    P: 'mekanism:pellet_antimatter',
    S: 'mekanism:logistical_sorter',
    R: 'mekanism:robit',
    T: 'mekanism:teleportation_core',
    X: 'mekanism:steel_casing'
  }).id('kubejs:digital_miner')

  let armas = prArmas()
  PR_CREATE.forEach(t => {
    armas.forEach(a => event.remove({ type: t, output: a }))
  })
  console.info('[PROFESIONES] recetas de Create quitadas para ' + armas.length + ' armas')
})
