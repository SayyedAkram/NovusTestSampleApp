'use strict';

// .claude/settings.json is shared with the user. aire-annexus owns only the hook handlers that run the
// AIRE document checker (aire-workflow/hooks/check-docs.cjs); every other key, event and handler is the
// user's and keeps its place. A changed file is re-serialised as JSON with its own indent unit, line
// endings and UTF-8 BOM; other hand layout (e.g. arrays kept on one line) is not preserved.

const { HelixError } = require('./fsutil');
const { decodeText, detectEol, BOM } = require('./blocks');

const SETTINGS_REL = '.claude/settings.json';
const CHECKER = 'aire-workflow/hooks/check-docs.cjs';
// Matches the current .cjs checker and the earlier .js one, so an update replaces an old entry.
const CHECKER_RX = /aire-workflow\/hooks\/check-docs\.c?js\b/;
const FRAMEWORK = `the framework's ${SETTINGS_REL}`;

const isObj = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const isAireHandler = (h) => isObj(h)
  && [h.command, ...(Array.isArray(h.args) ? h.args : [])].some((s) => typeof s === 'string' && CHECKER_RX.test(s));

// The framework's own .claude/settings.json: { "hooks": { <Event>: [ { matcher?, hooks: [handler] } ] } }.
// It holds the AIRE hooks and nothing else, because only "hooks" reaches a user's repository; and every
// handler runs the checker, which is how a later update finds and replaces it instead of adding a copy.
function parseFrameworkHooks(text) {
  let v;
  try {
    v = JSON.parse(text.replace(/^\uFEFF/, ''));
  } catch (e) {
    throw new HelixError(`${FRAMEWORK} is not valid JSON (${e.message}).`);
  }
  if (!isObj(v) || !isObj(v.hooks) || !Object.keys(v.hooks).length) throw new HelixError(`${FRAMEWORK} needs a non-empty "hooks" object.`);
  const extra = Object.keys(v).filter((k) => k !== 'hooks' && k !== '$schema');
  if (extra.length) throw new HelixError(`${FRAMEWORK} may hold only "hooks" (found ${extra.join(', ')}); nothing else is distributed.`);
  for (const [event, groups] of Object.entries(v.hooks)) {
    if (!Array.isArray(groups) || !groups.length) throw new HelixError(`${FRAMEWORK}: "${event}" must be a non-empty array.`);
    for (const g of groups) {
      if (!isObj(g) || !Array.isArray(g.hooks) || !g.hooks.length || !g.hooks.every(isAireHandler)) {
        throw new HelixError(`${FRAMEWORK}: every "${event}" handler must run ${CHECKER}.`);
      }
    }
  }
  return v.hooks;
}

// Removes AIRE handlers from one event's matcher groups; a group left with no handler is dropped.
function withoutAire(groups) {
  const kept = [];
  let removed = false;
  for (const g of groups) {
    if (isObj(g) && Array.isArray(g.hooks)) {
      const own = g.hooks.filter((h) => !isAireHandler(h));
      if (own.length !== g.hooks.length) removed = true;
      if (own.length) kept.push(own.length === g.hooks.length ? g : { ...g, hooks: own });
    } else {
      kept.push(g);
    }
  }
  return { kept, removed };
}

function serialize(obj, indent, eol, bom) {
  return Buffer.from((bom ? BOM : '') + JSON.stringify(obj, null, indent).replace(/\n/g, eol) + eol, 'utf8');
}

// Returns { action: 'created' | 'added' | 'updated' | 'unchanged', content: Buffer, hooksDisabled }.
//   added    the user's file gained the AIRE hooks
//   updated  the AIRE hooks it already had were replaced
function mergeClaudeSettings(existingBuf, frameworkHooks) {
  if (existingBuf === null) return { action: 'created', content: serialize({ hooks: frameworkHooks }, 2, '\n', false), hooksDisabled: false };
  const { text, bom } = decodeText(existingBuf, SETTINGS_REL);
  const eol = detectEol(text);
  if (!text.trim()) return { action: 'created', content: serialize({ hooks: frameworkHooks }, 2, eol, bom), hooksDisabled: false };

  let settings;
  try {
    settings = JSON.parse(text);
  } catch (e) {
    throw new HelixError(`${SETTINGS_REL} is not valid JSON (${e.message}). Fix it and re-run; aire-annexus does not rewrite a file it cannot parse.`);
  }
  if (!isObj(settings)) throw new HelixError(`${SETTINGS_REL} is not a JSON object.`);
  if (settings.hooks !== undefined && !isObj(settings.hooks)) throw new HelixError(`${SETTINGS_REL}: "hooks" is not an object.`);

  // Every event stays where it is; in an event the framework hooks, the AIRE groups go after the
  // user's own. Events new to the file are appended.
  const hooks = {};
  let hadAire = false;
  for (const [event, groups] of Object.entries(settings.hooks || {})) {
    if (!Array.isArray(groups)) {
      if (event in frameworkHooks) throw new HelixError(`${SETTINGS_REL}: hooks.${event} is not an array.`);
      hooks[event] = groups;
      continue;
    }
    const { kept, removed } = withoutAire(groups);
    hadAire = hadAire || removed;
    const next = event in frameworkHooks ? [...kept, ...frameworkHooks[event]] : kept;
    if (next.length || !groups.length) hooks[event] = next; // dropped: only AIRE handlers the framework no longer has
  }
  for (const [event, groups] of Object.entries(frameworkHooks)) if (!(event in hooks)) hooks[event] = groups;

  const next = { ...settings, hooks };
  const hooksDisabled = settings.disableAllHooks === true;
  if (JSON.stringify(next) === JSON.stringify(settings)) return { action: 'unchanged', content: existingBuf, hooksDisabled };
  const indent = (/^([ \t]+)"/m.exec(text) || [null, 2])[1];
  return { action: hadAire ? 'updated' : 'added', content: serialize(next, indent, eol, bom), hooksDisabled };
}

module.exports = { SETTINGS_REL, parseFrameworkHooks, mergeClaudeSettings, isAireHandler };
