# 28 · Unlock audio on an activating gesture and retry until it runs

**Why:** found by reading the code, not reproduced on a device. Audio unlocks from a one-shot `pointerdown`, but a touch `pointerdown` does not grant user activation, so on phones `AudioContext` can stay suspended and ticks never play.

Part of: 10. Depends on: 18. **Replaces part of issue 18** (`{ once: true }`). The `once` assertion is removed from the `18 · ...` test in `v2-layout.test.js`.

## Acceptance
- [ ] `unlockAudio` is registered with `addEventListener('pointerup', unlockAudio)` (or `'click'`) and `addEventListener('keydown', unlockAudio)`. Both have no `{ once: true }`, and there is no `pointerdown` registration.
- [ ] When `audio.state === 'running'` (checked after `resume()` resolves), `unlockAudio` removes both listeners with `removeEventListener`.
- [ ] Until then, each gesture tries again. A rejected `resume()` is still caught and stays silent.
- [ ] The mute button still calls `unlockAudio()`.

## Test
- File: `site/src/lib/v2-layout.test.js`, test `28 · ...`
- Run: `node --test --test-name-pattern="^28 " site/src/lib/v2-layout.test.js`
- Fails today because the unlock listens to `pointerdown` with `{ once: true }`.
- Manual check (a real phone is needed): tap a figure, then swipe. Ticks are audible.

## Out of scope
- Making the tick louder or different on phones.
