// kubejs/server_scripts/02_monedas_cofres.js
// Monedas en los cofres generados con el mundo (mazmorras, aldeas, templos, estructuras de mods...).
// Cada moneda tira por separado, así que un cofre puede traer varias o ninguna.
// Con Lootr cada jugador abre su propia copia del cofre y tira por su cuenta.
//
//   Moneda      Valor   Prob.    Cantidad
//   Spur          1     40 %     1-3
//   Bevel         8     20 %     1-3
//   Sprocket     16     10 %     1-2
//   Cog          64      1 %     1
//   Sun        4096   0.01 %     1

const $YadLootType = Java.loadClass('com.almostreliable.lootjs.core.LootType')

const YAD_CHEST_COINS = [
  // [moneda, probabilidad, mín, máx]
  ['numismatics:spur', 0.40, 1, 3],
  ['numismatics:bevel', 0.20, 1, 3],
  ['numismatics:sprocket', 0.10, 1, 2],
  ['numismatics:cog', 0.01, 1, 1],
  ['numismatics:sun', 0.0001, 1, 1]
]

// (Rhino: nada de let/const dentro de un try; la lógica va en una función aparte.)
function yadAddChestCoins(event) {
  let mod = event.addTableModifier($YadLootType.CHEST)
  YAD_CHEST_COINS.forEach(row => {
    let chance = row[1]
    mod.addLoot(LootEntry.of(row[0]).setCount([row[2], row[3]]).when(c => c.randomChance(chance)))
  })
}

LootJS.modifiers(event => {
  try { yadAddChestCoins(event) } catch (e) { console.error('[MONEDAS COFRES] ' + e) }
})
