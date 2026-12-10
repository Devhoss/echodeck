// Media transport action registry tests. ESM, node --test.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  ACTION_REGISTRY,
  ACTION_BY_ID,
  ACTION_CATEGORIES,
  SPEAKER_LEVEL_ACTIONS,
  MIC_LEVEL_ACTIONS,
  APP_LEVEL_ACTIONS,
  HOLD_REPEAT_ACTIONS,
  levelTargetFor,
} from "../src/actionRegistry.js";
import { ACTION_ICONS } from "../src/iconMap.js";

const MEDIA_ACTIONS = [
  { id: "media_play_pause", name: "Play/Pause", icon: "play-pause" },
  { id: "media_next", name: "Next Track", icon: "skip-forward" },
  { id: "media_prev", name: "Previous Track", icon: "skip-back" },
  { id: "media_stop", name: "Stop", icon: "square" },
];

test("all four media transport actions are registered in the Media category", () => {
  for (const want of MEDIA_ACTIONS) {
    const action = ACTION_BY_ID[want.id];
    assert.ok(action, `${want.id} missing from ACTION_REGISTRY`);
    assert.equal(action.name, want.name);
    assert.equal(action.icon, want.icon);
    assert.equal(action.category, "Media");
    assert.equal(action.defaults.action_value, "");
  }
  const mediaCategory = ACTION_CATEGORIES.find((c) => c.label === "Media");
  assert.ok(mediaCategory, "Media category missing");
  assert.deepEqual(
    mediaCategory.actions.map((a) => a.id).sort(),
    MEDIA_ACTIONS.map((a) => a.id).sort(),
  );
});

test("media actions explain that they target the active Windows media session", () => {
  for (const want of MEDIA_ACTIONS) {
    const info = ACTION_BY_ID[want.id].fields.find((f) => f.type === "info");
    assert.ok(info, `${want.id} has no info field`);
    assert.match(info.text, /currently active Windows media session/);
  }
});

test("media actions are not level or hold-repeat actions", () => {
  for (const want of MEDIA_ACTIONS) {
    assert.equal(levelTargetFor(want.id), null, want.id);
    assert.equal(SPEAKER_LEVEL_ACTIONS.has(want.id), false, want.id);
    assert.equal(MIC_LEVEL_ACTIONS.has(want.id), false, want.id);
    assert.equal(APP_LEVEL_ACTIONS.has(want.id), false, want.id);
    assert.equal(HOLD_REPEAT_ACTIONS.has(want.id), false, want.id);
  }
});

test("media action icons resolve in iconMap", () => {
  for (const want of MEDIA_ACTIONS) {
    assert.ok(ACTION_ICONS[want.icon], `${want.icon} missing from ACTION_ICONS`);
  }
});

test("there are no separate discrete Play and Pause action ids", () => {
  // Windows media keys toggle (VK_MEDIA_PLAY_PAUSE); robotjs maps both
  // audio_play and audio_pause to it. Discrete ids would lie.
  const ids = ACTION_REGISTRY.map((a) => a.id);
  assert.equal(ids.includes("media_play"), false);
  assert.equal(ids.includes("media_pause"), false);
});
