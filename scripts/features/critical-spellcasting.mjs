import { MODULE_ID } from "../constants.mjs";
import { getPrimaryHandlerId, t } from "../util.mjs";

const FEATURE_ID = "critical-spellcasting";
const IMPROVEMENT_ID = "critical-spellcasting-improvement";
const FLAG_TYPE = "critical-spellcasting-card";
const FLAG_APPLIED = "applied";

const recentlyHandled = new Set();

export function registerCriticalSpellcasting() {
  console.log(`${MODULE_ID} | registering Critical Spellcasting hooks`);
  Hooks.on("createChatMessage", onChatMessage);
  Hooks.on("renderChatMessageHTML", attachApplyButton);
  Hooks.on("dnd5e.preRollAttackV2", onPreRollAttack);
}

/* -------------------------------------------- */
/*  Improved Critical (spell attacks)           */
/* -------------------------------------------- */

/**
 * dnd5e only applies `flags.dnd5e.spellCriticalThreshold` to attacks made by
 * *spell* items. Features that make spell attacks (e.g. Charnel Touch, a melee
 * spell attack on a feat) would otherwise still crit only on a 20. Apply the
 * actor's spell crit threshold to any spell attack that isn't a spell item.
 */
function onPreRollAttack(config) {
  try {
    const activity = config?.subject;
    const item = activity?.item;
    const actor = activity?.actor;
    if ( !item || !actor || (item.type === "spell") ) return;
    if ( !["msak", "rsak"].includes(activity.actionType) ) return;

    const threshold = Number(actor.flags?.dnd5e?.spellCriticalThreshold);
    if ( !Number.isFinite(threshold) || (threshold >= 20) ) return;

    for ( const roll of config.rolls ?? [] ) {
      roll.options ??= {};
      roll.options.criticalSuccess = Math.min(roll.options.criticalSuccess ?? 20, threshold);
    }
  } catch(err) {
    console.error(`${MODULE_ID} | Critical Spellcasting attack hook failed`, err);
  }
}

/* -------------------------------------------- */
/*  Critical Failures (saving throws)           */
/* -------------------------------------------- */

async function onChatMessage(message) {
  try {
    if ( recentlyHandled.has(message.id) ) return;

    const rolls = message.rolls ?? [];
    if ( rolls.length === 0 ) return;

    // dnd5e flags every saving throw message with roll.type "save".
    const dnd5eFlags = message.flags?.dnd5e;
    if ( dnd5eFlags?.roll?.type !== "save" ) return;

    // A save rolled from a spell's chat card carries a link back to that card,
    // which in turn identifies the activity that forced the save.
    const originatingMessageId = dnd5eFlags.originatingMessage ?? null;
    const originMsg = originatingMessageId ? game.messages.get(originatingMessageId) : null;
    const activityUuid = originMsg?.flags?.dnd5e?.activity?.uuid ?? null;
    if ( !activityUuid ) return;

    const activity = await fromUuid(activityUuid);
    if ( !activity ) return;

    const sourceItem = activity.item;
    if ( sourceItem?.type !== "spell" ) return;

    const sourceActor = activity.actor;
    if ( !sourceActor ) return;

    const csFeature = sourceActor.items.find(i => i.system?.identifier === FEATURE_ID);
    if ( !csFeature ) return;

    const csImprovement = sourceActor.items.find(i => i.system?.identifier === IMPROVEMENT_ID);
    const threshold = csImprovement ? 2 : 1;

    const naturalRoll = extractNaturalD20(rolls[0]);
    if ( typeof naturalRoll !== "number" ) return;
    if ( naturalRoll > threshold ) return;

    const targetActor = resolveTargetActor(message);
    if ( !targetActor ) return;

    recentlyHandled.add(message.id);
    setTimeout(() => recentlyHandled.delete(message.id), 5000);

    if ( game.user.id !== getPrimaryHandlerId(sourceActor) ) return;

    await postCard({
      sourceActor,
      sourceItem,
      targetActor,
      naturalRoll,
      threshold,
      hasDamage: (activity.damage?.parts?.length ?? 0) > 0,
      activityUuid,
      originatingMessageId,
      scaling: Number(originMsg?.system?.scaling ?? originMsg?.flags?.dnd5e?.scaling ?? 0) || 0
    });
  } catch(err) {
    console.error(`${MODULE_ID} | Critical Spellcasting hook failed`, err);
  }
}

/**
 * The kept natural d20 result of a saving throw roll.
 * @param {Roll} roll
 * @returns {number|null}
 */
function extractNaturalD20(roll) {
  if ( !roll ) return null;
  const d20 = roll.d20 ?? roll.dice?.find(d => d.faces === 20);
  const kept = d20?.results?.find(r => r.active && !r.discarded) ?? d20?.results?.find(r => !r.discarded);
  return typeof kept?.result === "number" ? kept.result : null;
}

function esc(text) {
  const div = document.createElement("div");
  div.textContent = String(text ?? "");
  return div.innerHTML;
}

function resolveTargetActor(message) {
  const speaker = message.speaker;
  if ( speaker?.token ) {
    const scene = game.scenes.get(speaker.scene) ?? canvas.scene;
    const tokenDoc = scene?.tokens?.get(speaker.token);
    if ( tokenDoc?.actor ) return tokenDoc.actor;
  }
  if ( speaker?.actor ) return game.actors.get(speaker.actor) ?? null;
  return null;
}

async function postCard({
  sourceActor, sourceItem, targetActor, naturalRoll, threshold,
  hasDamage, activityUuid, originatingMessageId, scaling
}) {
  const headline = t("CriticalSpellcasting.Headline", {
    target: `<em>${esc(targetActor.name)}</em>`,
    roll: `<strong>${naturalRoll}</strong>`,
    spell: `<em>${esc(sourceItem.name)}</em>`
  });

  const damageBlock = hasDamage
    ? `<p>${t("CriticalSpellcasting.DamageHint")}</p>`
    : `<p><em>${t("CriticalSpellcasting.NoDamage")}</em></p>`;

  const button = hasDamage
    ? `<div class="card-buttons"><button type="button" data-action="critical-spellcasting-roll">`
      + `<i class="fa-solid fa-dice-d20"></i> ${t("CriticalSpellcasting.RollButton")}</button></div>`
    : "";

  const content = `
<div class="dnd5e2 chat-card">
  <section class="card-header description">
    <header class="summary">
      <img class="gold-icon" src="${sourceItem.img || "icons/svg/skull.svg"}" alt="${t("CriticalSpellcasting.Title")}">
      <div class="name-stacked border">
        <span class="title">${t("CriticalSpellcasting.Title")}</span>
        <span class="subtitle">${t(threshold === 2 ? "CriticalSpellcasting.SubtitleImproved" : "CriticalSpellcasting.Subtitle")}</span>
      </div>
    </header>
    <section class="details card-content">
      <div class="wrapper">
        <p>${headline}</p>
        ${damageBlock}
      </div>
    </section>
  </section>
  ${button}
</div>`.trim();

  const ownerIds = game.users
    .filter(u => sourceActor.testUserPermission(u, "OWNER"))
    .map(u => u.id);
  const whisper = ownerIds.length < game.users.size ? ownerIds : [];

  await ChatMessage.create({
    speaker: ChatMessage.getSpeaker({ actor: sourceActor }),
    content,
    whisper,
    flags: {
      [MODULE_ID]: {
        type: FLAG_TYPE,
        targetUuid: targetActor.uuid,
        sourceActorUuid: sourceActor.uuid,
        sourceItemUuid: sourceItem.uuid,
        activityUuid,
        originatingMessageId,
        scaling
      }
    }
  });
}

function attachApplyButton(message, html) {
  if ( message.getFlag(MODULE_ID, "type") !== FLAG_TYPE ) return;
  const root = html instanceof HTMLElement ? html : html?.[0];
  const button = root?.querySelector('button[data-action="critical-spellcasting-roll"]');
  if ( !button ) return;

  if ( message.getFlag(MODULE_ID, FLAG_APPLIED) ) {
    button.disabled = true;
    button.innerHTML = `<i class="fa-solid fa-check"></i> ${t("CriticalSpellcasting.Rolled")}`;
    return;
  }

  button.addEventListener("click", async event => {
    event.preventDefault();
    await rollCriticalDamage(message, button);
  });
}

async function rollCriticalDamage(message, button) {
  try {
    const activityUuid = message.getFlag(MODULE_ID, "activityUuid");
    if ( !activityUuid ) return;

    let activity = await fromUuid(activityUuid);
    if ( !activity?.rollDamage ) {
      ui.notifications.warn(t("CriticalSpellcasting.MissingActivity"));
      return;
    }

    // Re-apply the cast's upcast level the same way dnd5e does for its own chat
    // card buttons: clone the item with the scaling flag so both damage-part
    // scaling and any @scaling references in formulas resolve correctly.
    // Cantrip scaling comes from the roll data (character level). dnd5e reads
    // `rollConfig.scaling ?? rollData.scaling`, so passing `scaling: 0` would
    // override it and drop the cantrip dice: only pass a positive upcast value.
    const scaling = Number(message.getFlag(MODULE_ID, "scaling") ?? 0) || 0;
    if ( scaling > 0 ) {
      const item = activity.item.clone({ "flags.dnd5e.scaling": scaling }, { keepId: true });
      activity = item.system.activities.get(activity.id) ?? activity;
    }

    // `isCritical` makes dnd5e double every damage die (respecting the world's
    // critical damage settings). The resulting damage card has the standard
    // Apply buttons, so the damage is applied to the target as usual.
    const originatingMessageId = message.getFlag(MODULE_ID, "originatingMessageId");
    const messageConfig = originatingMessageId
      ? { data: { "flags.dnd5e.originatingMessage": originatingMessageId } } : {};
    const rollConfig = { isCritical: true };
    if ( scaling > 0 ) rollConfig.scaling = scaling;
    await activity.rollDamage(rollConfig, { configure: false }, messageConfig);

    if ( message.isOwner ) await message.setFlag(MODULE_ID, FLAG_APPLIED, true);
    if ( button ) {
      button.disabled = true;
      button.innerHTML = `<i class="fa-solid fa-check"></i> ${t("CriticalSpellcasting.Rolled")}`;
    }
  } catch(err) {
    console.error(`${MODULE_ID} | Critical Spellcasting roll failed`, err);
  }
}
