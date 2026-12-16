import { MODULE_ID } from "../constants.mjs";
import { relabelScalingField, t } from "../util.mjs";

/**
 * Activities that restore their feature's single use by expending a spell slot
 * (Sacrificial Thralls: level 2+, Undying Servitude: level 3+).
 *
 * The activity data itself consumes the spell slot (with level scaling). dnd5e
 * can't express "regain a use" as consumption without risking a negative
 * `uses.spent` (which fails validation), so this hook adds the item update
 * to the same consumption batch: slot and use change atomically, and
 * dnd5e's own "Refund" button on the chat card restores the slot.
 */
const RESTORE_ACTIVITY_MIN_LEVEL = {
  valdNecSacThrRst: 2,
  valdNecUndySvRst: 3
};
const RESTORE_ACTIVITY_IDS = new Set(Object.keys(RESTORE_ACTIVITY_MIN_LEVEL));

export function registerSlotRestore() {
  console.log(`${MODULE_ID} | registering slot-restore hooks`);
  Hooks.on("dnd5e.preUseActivity", onPreUseActivity);
  Hooks.on("dnd5e.activityConsumption", onActivityConsumption);
  Hooks.on("renderActivityUsageDialog", onUsageDialogRender);
}

/** The slider counts steps above the minimum slot level; say so in its label. */
function onUsageDialogRender(app, html) {
  try {
    const activity = app?.activity ?? app?.config?.activity;
    if ( !isRestoreActivity(activity) ) return;
    const root = html instanceof HTMLElement ? html : html?.[0];
    const min = RESTORE_ACTIVITY_MIN_LEVEL[activity.id];
    if ( root ) relabelScalingField(root, t("SlotRestore.SlotLevelLabel", { min, next: min + 1 }));
  } catch(err) {
    console.warn(`${MODULE_ID} | slot-restore dialog relabel failed`, err);
  }
}

function isRestoreActivity(activity) {
  return RESTORE_ACTIVITY_IDS.has(activity?.id) && (activity?.item?.system?.uses?.max > 0);
}

/** Don't let the player waste a spell slot when the feature is already available. */
function onPreUseActivity(activity) {
  try {
    if ( !isRestoreActivity(activity) ) return;
    if ( (activity.item.system.uses.spent ?? 0) > 0 ) return;
    ui.notifications.info(t("SlotRestore.AlreadyAvailable", { name: activity.item.name }));
    return false;
  } catch(err) {
    console.error(`${MODULE_ID} | slot-restore pre-use hook failed`, err);
  }
}

/** Reset the feature's spent uses in the same batch as the spell slot. */
function onActivityConsumption(activity, usageConfig, _messageConfig, updates) {
  try {
    if ( !isRestoreActivity(activity) ) return;
    // Only when a spell slot is actually being expended in this batch
    // (the player may untick consumption in the usage dialog).
    const spendsSlot = Object.keys(foundry.utils.flattenObject(updates.actor ?? {}))
      .some(k => /^system\.spells\.spell\d\.value$/.test(k));
    if ( !spendsSlot ) return;

    const item = activity.item;
    const index = updates.item.findIndex(i => i._id === item.id);
    const change = { "system.uses.spent": 0 };
    if ( index === -1 ) updates.item.push({ _id: item.id, ...change });
    else Object.assign(updates.item[index], change);
  } catch(err) {
    console.error(`${MODULE_ID} | slot-restore consumption hook failed`, err);
  }
}
