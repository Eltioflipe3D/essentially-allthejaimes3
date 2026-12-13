// kubejs/startup_scripts/eventos.js
// ============================================================================
//  EVENTOS DE TEMPORADA
//  Cada evento: clave: { activo: true, titulo: '...', texto: '...' }
//  Los activos se anuncian al entrar (server_scripts/06_eventos.js).
//  El permiso de armas ya no es un evento: ahora es cosa del Armero (profesiones).
// ============================================================================

global.EVENTOS = {}

// ---------------------------------------------------------------------------
//  Permisos de las profesiones. Caducan a las 48 horas reales y los renueva con
//  clic derecho quien ejerza la profesión. Todo lo hace el mod de la tienda
//  (config/skyshop/professions.json); aquí solo se registran los objetos.
// ---------------------------------------------------------------------------
StartupEvents.registry('item', event => {
  const permiso = (id, nombre, textura) => event.create(id).displayName(Text.of(nombre)).texture(textura).unstackable().rarity('rare')
  permiso('permiso_armas', 'Permiso de armas', 'create:item/schematic')
  permiso('permiso_minero_digital', 'Permiso de minero digital', 'minecraft:item/paper')
  permiso('permiso_magia', 'Permiso de magia', 'minecraft:item/enchanted_book')
  permiso('permiso_espacial', 'Permiso espacial', 'minecraft:item/filled_map')
  permiso('decreto_profundidad', 'Decreto de profundidad', 'minecraft:item/writable_book')
})
