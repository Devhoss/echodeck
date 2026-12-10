// Media transport dispatch tests. The injected keyTap collector means no
// real media key is ever fired from this suite — the mapping is the behaviour
// under test, not the keyboard.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { MEDIA_KEYS, dispatchMediaKey } = require("../src/actions");

test("MEDIA_KEYS maps the four deck actions to robotjs media keys", () => {
  assert.deepEqual(MEDIA_KEYS, {
    media_play_pause: "audio_play",
    media_next: "audio_next",
    media_prev: "audio_prev",
    media_stop: "audio_stop",
  });
});

test("dispatch calls the injected keyTap once with the mapped key", () => {
  for (const [type, key] of Object.entries(MEDIA_KEYS)) {
    const seen = [];
    assert.equal(dispatchMediaKey(type, (k) => seen.push(k)), true);
    assert.deepEqual(seen, [key], type);
  }
});

test("unknown types never reach the keyTap boundary", () => {
  const seen = [];
  const collect = (k) => seen.push(k);
  assert.equal(dispatchMediaKey("media_shuffle", collect), false);
  assert.equal(dispatchMediaKey("volume_up", collect), false);
  assert.equal(dispatchMediaKey("", collect), false);
  assert.deepEqual(seen, []);
});

test("there are no discrete Play/Pause media action ids", () => {
  // VK_MEDIA_PLAY_PAUSE is a toggle; discrete ids would claim behaviour
  // Windows cannot deliver.
  assert.equal("media_play" in MEDIA_KEYS, false);
  assert.equal("media_pause" in MEDIA_KEYS, false);
});
