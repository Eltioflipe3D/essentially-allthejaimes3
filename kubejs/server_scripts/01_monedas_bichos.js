// kubejs/server_scripts/01_monedas_bichos.js
// Monedas de Create: Numismatics al matar bichos hostiles.
// Valores: Spur 1 · Bevel 8 · Sprocket 16 · Cog 64 · Crown 512 · Sun 4096
//
// Regla:
//   - Solo bichos hostiles y solo si los mata un jugador (así no valen las granjas de lava/caída).
//   - Monedas = 1 spur por cada 5 corazones COMPLETOS de vida máxima (10 de vida = 5 corazones).
//     Zombi (10 corazones) -> 2 · Enderman (20) -> 4 · Wither (150) -> 30. Menos de 5 corazones -> nada.
//   - 50 % de probabilidad de que suelte ese botín; si no, nada.
// Reliquias del mercado negro (mod de la tienda, clase Relics):
//   - "+X % monedas de bichos" y Avaricia (10 % de x5) cambian la cantidad.
//   - Ecos: 20 % de soltar además 1 bevel (la moneda siguiente al spur).

const YAD_MOB_COIN = 'numismatics:spur'
const YAD_ECHO_COIN = 'numismatics:bevel'
const YAD_MOB_CHANCE = 0.5
const YAD_MOB_HP_PER_COIN = 10 // 5 corazones
const $YadRelics = Java.loadClass('dev.skypoly.skyshop.Relics')

function yadMobCoins(event) {
  let entity = event.entity
  if (!entity.isMonster()) return
  let player = event.source.player
  if (!player) return
  let coins = Math.floor(entity.getMaxHealth() / YAD_MOB_HP_PER_COIN)
  if (coins < 1) return
  if (Math.random() >= YAD_MOB_CHANCE) return
  coins = $YadRelics.mobCoins(player, coins)
  while (coins > 0) {
    let k = Math.min(64, coins)
    coins -= k
    entity.block.popItem(Item.of(YAD_MOB_COIN, k))
  }
  if ($YadRelics.echo(player)) entity.block.popItem(Item.of(YAD_ECHO_COIN, 1))
}

EntityEvents.death(event => {
  try { yadMobCoins(event) } catch (e) { console.error('[MONEDAS BICHOS] ' + e) }
})
