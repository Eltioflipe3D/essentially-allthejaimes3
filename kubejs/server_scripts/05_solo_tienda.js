// Objetos que SOLO se pueden conseguir en la tienda (categoría "Objetos OP"): fuera sus recetas.
const $YadSoloTienda = [
  'mekanism:mekasuit_helmet', 'mekanism:mekasuit_bodyarmor', 'mekanism:mekasuit_pants', 'mekanism:mekasuit_boots',
  'mekanism:meka_tool', 'mekanism:atomic_disassembler', 'mekanism:jetpack',
  'ad_astra:tier_3_rocket', 'ad_astra:tier_4_rocket',
  'sophisticatedbackpacks:netherite_backpack'
]

ServerEvents.recipes(event => {
  $YadSoloTienda.filter(id => Item.exists(id)).forEach(id => event.remove({ output: id }))
  console.info('[SOLO TIENDA] recetas quitadas para ' + $YadSoloTienda.length + ' objetos')
})
