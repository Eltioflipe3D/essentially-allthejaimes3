// kubejs/client_scripts/baneados.js
// Oculta en JEI/EMI los objetos prohibidos (lista en server_scripts/03_baneados.js).
const YAD_HIDDEN = [
  'artifacts:eternal_steak',
  'relics:infinity_ham'
]

RecipeViewerEvents.removeEntries('item', event => {
  YAD_HIDDEN.forEach(id => { if (Item.exists(id)) event.remove(id) })
})
