import { I18N } from "./constants.mjs";

/**
 * Pick the single client that should run a side-effect for a given actor,
 * to avoid duplicate writes when multiple clients have the actor loaded.
 * Prefers the actor's primary online player owner; falls back to active GM.
 */
export function getPrimaryHandlerId(actor) {
  const playerOwners = game.users.filter(
    u => !u.isGM && u.active && actor.testUserPermission(u, "OWNER")
  );
  if (playerOwners.length > 0) {
    return [...playerOwners].sort((a, b) => a.id.localeCompare(b.id))[0].id;
  }
  const activeGMs = game.users.filter(u => u.isGM && u.active);
  return activeGMs.length > 0
    ? [...activeGMs].sort((a, b) => a.id.localeCompare(b.id))[0].id
    : null;
}

/**
 * Pick a single GM client to act on cross-actor side effects that need
 * OWNER-level permission on actors the local user doesn't own.
 * Returns the lowest-id active GM, or null if none online.
 */
export function getPrimaryGmId() {
  const activeGMs = game.users.filter(u => u.isGM && u.active);
  if (activeGMs.length === 0) return null;
  return [...activeGMs].sort((a, b) => a.id.localeCompare(b.id))[0].id;
}

/**
 * Distance in scene units (typically feet) between two tokens.
 * Uses the canvas grid's measurePath when available; falls back to raw
 * pythagorean distance scaled by grid distance.
 */
export function measureDistance(tokenA, tokenB) {
  const a = tokenA?.center ?? { x: tokenA?.x, y: tokenA?.y };
  const b = tokenB?.center ?? { x: tokenB?.x, y: tokenB?.y };
  if (a?.x == null || b?.x == null) return Infinity;
  if (canvas.grid?.measurePath) {
    const result = canvas.grid.measurePath([a, b]);
    return result?.distance ?? 0;
  }
  const size = canvas.grid?.size ?? 100;
  const sceneDist = canvas.scene?.grid?.distance ?? 5;
  const dx = (a.x - b.x) / size;
  const dy = (a.y - b.y) / size;
  return Math.hypot(dx, dy) * sceneDist;
}

/**
 * Localize (and optionally format) a key from this module's namespace.
 * @param {string} key      Key relative to the module namespace, e.g. "DarkArcana.Restored".
 * @param {object} [data]   Format data; when provided, game.i18n.format is used.
 * @returns {string}
 */
export function t(key, data) {
  const full = `${I18N}.${key}`;
  return data ? game.i18n.format(full, data) : game.i18n.localize(full);
}

/**
 * Replace the label of the activity usage dialog's scaling slider.
 * Matches the label dnd5e renders ("DND5E.ScalingValue", in whatever language is active),
 * so it works for non-English clients too.
 * @param {HTMLElement} root   Rendered dialog element.
 * @param {string} label       Replacement label.
 */
export function relabelScalingField(root, label) {
  const original = game.i18n.localize("DND5E.ScalingValue").trim().toLowerCase();
  for ( const node of root.querySelectorAll("label, span.label") ) {
    if ( (node.textContent ?? "").trim().toLowerCase() === original ) node.textContent = label;
  }
}
