import { MODULE_ID } from "../constants.mjs";
import { t } from "../util.mjs";

const FEATURE_ID = "animate-dead-necromancer";
const SPELL_IDENTIFIER = "animate-dead";
const SPELL_UUID = `Compendium.${MODULE_ID}.class-features.Item.valdNecADspell01`;

/**
 * The Animate Dead (Necromancer) feat carries a utility activity named
 * "Cast Animate Dead". When the player triggers that activity, this hook
 * cancels it and instead invokes `spell.use()` on the actor's Animate Dead
 * spell — same flow as casting from the Spells tab (slot dialog, slot
 * consumption, summon profile picker).
 */
export function registerAnimateDeadShortcut() {
  console.log(`${MODULE_ID} | registering Animate Dead shortcut hook`);
  Hooks.on("dnd5e.preUseActivity", onPreUseActivity);
}

/**
 * Find the module's Necromancer version of Animate Dead on the actor.
 * The SRD/PHB spell shares the "animate-dead" identifier, so prefer the copy
 * whose compendium source is this module, and only then fall back to the
 * identifier (e.g. for actors whose spell was dragged in manually). The
 * standard spell (1 minute casting time) is never used as a fallback.
 * @param {Actor5e} actor
 * @returns {Item5e|undefined}
 */
function findNecromancerAnimateDead(actor) {
  const sourced = actor.sourcedItems?.get(SPELL_UUID)?.first?.();
  if ( sourced ) return sourced;
  const spells = actor.items.filter(i => (i.type === "spell") && (i.system?.identifier === SPELL_IDENTIFIER));
  return spells.find(i => i._stats?.compendiumSource === SPELL_UUID)
    ?? spells.find(i => i.system?.activation?.type === "action");
}

function onPreUseActivity(activity, _usageConfig, _dialogConfig, _messageConfig) {
  try {
    const item = activity?.item ?? activity?.parent;
    if ( item?.getFlag?.(MODULE_ID, "feature") !== FEATURE_ID ) return;

    const actor = activity?.actor;
    if ( !actor ) return;

    const spell = findNecromancerAnimateDead(actor);
    if ( !spell ) {
      ui.notifications.warn(t("AnimateDead.MissingSpell"));
      return false;
    }

    // Async fire-and-forget; we cancel the feat's activity by returning false
    // synchronously so the system doesn't post a separate utility card.
    spell.use();
    return false;
  } catch(err) {
    console.error(`${MODULE_ID} | Animate Dead shortcut hook failed`, err);
  }
}
