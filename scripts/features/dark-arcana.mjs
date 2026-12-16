import { MODULE_ID } from "../constants.mjs";
import { getPrimaryHandlerId, relabelScalingField, t } from "../util.mjs";

const FEATURE_ID = "dark-arcana";
const CHARNEL_TOUCH_IDENTIFIER = "charnel-touch";

const recentlyHandled = new Set();

export function registerDarkArcana() {
  console.log(`${MODULE_ID} | registering Dark Arcana hooks`);
  Hooks.on("createChatMessage", onChatMessage);
  Hooks.on("renderActivityUsageDialog", onUsageDialogRender);
}

async function onChatMessage(message) {
  try {
    const rolls = message?.rolls ?? [];
    if (rolls.length === 0) return;

    const activityUuid = message.flags?.dnd5e?.activity?.uuid;
    if (!activityUuid) return;
    // Only the "Recovered Points" formula roll refills the pool.
    if (message.flags?.dnd5e?.roll?.type !== "generic") return;

    const activity = await fromUuid(activityUuid);
    if (!activity) return;

    const item = activity.item ?? activity.parent;
    if (item?.getFlag?.(MODULE_ID, "feature") !== FEATURE_ID) return;

    if (recentlyHandled.has(message.id)) return;
    recentlyHandled.add(message.id);
    setTimeout(() => recentlyHandled.delete(message.id), 5000);

    const actor = item.actor ?? activity.actor;
    if (!actor) return;

    if (game.user.id !== getPrimaryHandlerId(actor)) {
      console.log(`${MODULE_ID} | Dark Arcana: not primary handler, skipping`);
      return;
    }

    const restored = rolls.reduce(
      (acc, r) => acc + (Number(r?.total) || 0),
      0
    );
    console.log(`${MODULE_ID} | Dark Arcana: extracted restored=${restored} from ${rolls.length} roll(s)`);
    if (restored <= 0) return;

    const charnelTouch = actor.items.find(
      i => i.system?.identifier === CHARNEL_TOUCH_IDENTIFIER
    );
    if (!charnelTouch) {
      ui.notifications.warn(t("DarkArcana.MissingCharnelTouch"));
      return;
    }

    const currentSpent = Number(charnelTouch.system?.uses?.spent ?? 0);
    if (currentSpent <= 0) {
      await ChatMessage.create({
        speaker: ChatMessage.getSpeaker({ actor }),
        content: `<p>${t("DarkArcana.PoolFull", { restored })}</p>`,
      });
      return;
    }

    const newSpent = Math.max(0, currentSpent - restored);
    const actuallyRestored = currentSpent - newSpent;
    await charnelTouch.update({ "system.uses.spent": newSpent });

    await ChatMessage.create({
      speaker: ChatMessage.getSpeaker({ actor }),
      content: `<p>${t(actuallyRestored === 1 ? "DarkArcana.RestoredOne" : "DarkArcana.Restored", {
        restored: actuallyRestored
      })}</p>`,
    });
  } catch (err) {
    console.error(`${MODULE_ID} | Dark Arcana chat hook failed`, err);
  }
}

/**
 * Relabel the "Scaling Value" field in the activity usage dialog to
 * "Spell Slot Level" when the activity belongs to Dark Arcana.
 */
function onUsageDialogRender(app, html) {
  try {
    const activity = app?.activity ?? app?.config?.activity;
    const item = activity?.item ?? activity?.parent;
    if (item?.getFlag?.(MODULE_ID, "feature") !== FEATURE_ID) return;

    const root = html instanceof HTMLElement ? html : html?.[0];
    if (!root) return;

    relabelScalingField(root, t("DarkArcana.SpellSlotLevel"));
  } catch (err) {
    console.warn(`${MODULE_ID} | Dark Arcana dialog relabel failed`, err);
  }
}
