// The build uses this same lookup for the output filenames. Never key on a
// player's item name, roll or save ID. Matching silhouettes share a download.
window.BFWeaponPortrait = function weaponPortrait(w) {
  const key=forgedWeaponPortraitKey(w);
  return key ? 'icons/forged/'+key+'.webp?v=2479' : null;
};
function forgedWeaponPortraitKey(w) {
  if (!w?.art || w.art === 'fist') return null;
  if (w.art === 'flintlock') return w.intrinsic === 'pirate' ? 'pirate' : 'flintlock';
  const shape = ['shortbow','rapier','holyscepter','arcaneorb'].includes(w.arche) ? w.arche : w.art;
  if (!['sword','rapier','great','dagger','spellblade','hammer','axe','javelin','wand','holyscepter','arcaneorb','staff','bow','shortbow','cross','scythe'].includes(shape)) return null;
  const tier = ({uncommon:1,rare:1,epic:2,legendary:3,mythic:3})[w.rarity] || 0;
  const el = ['storm','lightning'].includes(w.el) ? 'arcane' : w.el;
  const tint = ['fire','ice','holy','arcane','void','poison'].includes(el) ? el : 'plain';
  if (shape === 'cross') return 'cross-' + tint;
  const mark = window.BFTreasures?.record(w)?.mark;
  return shape + '-' + tier + '-' + (mark || tint);
};
