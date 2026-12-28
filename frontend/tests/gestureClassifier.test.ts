import test from 'node:test';
import assert from 'node:assert/strict';
import type { NormalizedLandmark } from '@mediapipe/tasks-vision';
import { classifyGesture, GestureSmoother } from '../src/utils/gestureClassifier.ts';

function lm(x: number, y: number, z = 0): NormalizedLandmark {
  return { x, y, z, visibility: 1 };
}

/**
 * Builds a synthetic 21-landmark upright hand pose.
 * Finger indices:
 * - thumb: extended = true/false
 * - index, middle, ring, pinky: extended = true/false
 */
function buildHand(opts: {
  thumb?: boolean;
  index?: boolean;
  middle?: boolean;
  ring?: boolean;
  pinky?: boolean;
  thumbDirection?: 'up' | 'down' | 'side';
  thumbIndexTouch?: boolean;
}): NormalizedLandmark[] {
  const pts: NormalizedLandmark[] = new Array(21);
  // 0: Wrist
  pts[0] = lm(0.5, 0.8);

  // Thumb (1..4)
  pts[1] = lm(0.42, 0.75);
  pts[2] = lm(0.38, 0.7);
  if (opts.thumbDirection === 'up') {
    pts[3] = lm(0.42, 0.55);
    pts[4] = lm(0.42, 0.42);
  } else if (opts.thumbDirection === 'down') {
    pts[3] = lm(0.42, 0.92);
    pts[4] = lm(0.42, 1.05);
  } else if (opts.thumb) {
    pts[3] = lm(0.32, 0.65);
    pts[4] = lm(0.24, 0.6);
  } else {
    pts[3] = lm(0.45, 0.64);
    pts[4] = lm(0.52, 0.58);
  }

  const fingerSpecs = [
    { base: 5, x: 0.45, extended: !!opts.index },
    { base: 9, x: 0.5, extended: !!opts.middle },
    { base: 13, x: 0.55, extended: !!opts.ring },
    { base: 17, x: 0.6, extended: !!opts.pinky },
  ];

  for (const f of fingerSpecs) {
    pts[f.base] = lm(f.x, 0.6); // MCP
    if (f.extended) {
      pts[f.base + 1] = lm(f.x, 0.5); // PIP
      pts[f.base + 2] = lm(f.x, 0.42); // DIP
      pts[f.base + 3] = lm(f.x, 0.34); // TIP
    } else {
      pts[f.base + 1] = lm(f.x, 0.56); // PIP
      pts[f.base + 2] = lm(f.x, 0.64); // DIP
      pts[f.base + 3] = lm(f.x, 0.68); // TIP (closer to wrist than PIP)
    }
  }

  if (opts.thumbIndexTouch) {
    pts[4] = lm(0.43, 0.54);
    pts[8] = lm(0.44, 0.55);
  }

  return pts;
}

test('classifies Open Palm -> Hello / வணக்கம்', () => {
  const res = classifyGesture(
    buildHand({ thumb: true, index: true, middle: true, ring: true, pinky: true }),
  );
  assert.equal(res.gesture, 'Open Palm');
  assert.equal(res.english, 'Hello');
  assert.equal(res.tamil, 'வணக்கம்');
});

test('classifies Closed Fist -> Stop / நிறுத்து', () => {
  const res = classifyGesture(buildHand({}));
  assert.equal(res.gesture, 'Closed Fist');
  assert.equal(res.english, 'Stop');
  assert.equal(res.tamil, 'நிறுத்து');
});

test('classifies Thumbs Up -> Yes / ஆம்', () => {
  const res = classifyGesture(buildHand({ thumb: true, thumbDirection: 'up' }));
  assert.equal(res.gesture, 'Thumbs Up');
  assert.equal(res.english, 'Yes');
  assert.equal(res.tamil, 'ஆம்');
});

test('classifies Thumbs Down -> No / இல்லை', () => {
  const res = classifyGesture(buildHand({ thumb: true, thumbDirection: 'down' }));
  assert.equal(res.gesture, 'Thumbs Down');
  assert.equal(res.english, 'No');
  assert.equal(res.tamil, 'இல்லை');
});

test('classifies Index Finger Up -> One / ஒன்று', () => {
  const res = classifyGesture(buildHand({ index: true }));
  assert.equal(res.gesture, 'Index Finger Up');
  assert.equal(res.english, 'One');
  assert.equal(res.tamil, 'ஒன்று');
});

test('classifies V Sign -> Two / இரண்டு', () => {
  const res = classifyGesture(buildHand({ index: true, middle: true }));
  assert.equal(res.gesture, 'V Sign');
  assert.equal(res.english, 'Two');
  assert.equal(res.tamil, 'இரண்டு');
});

test('classifies Three Fingers -> Three / மூன்று', () => {
  const res = classifyGesture(buildHand({ index: true, middle: true, ring: true }));
  assert.equal(res.gesture, 'Three Fingers');
  assert.equal(res.english, 'Three');
  assert.equal(res.tamil, 'மூன்று');
});

test('classifies Four Fingers -> Four / நான்கு', () => {
  const res = classifyGesture(
    buildHand({ index: true, middle: true, ring: true, pinky: true }),
  );
  assert.equal(res.gesture, 'Four Fingers');
  assert.equal(res.english, 'Four');
  assert.equal(res.tamil, 'நான்கு');
});

test('classifies OK Sign -> Okay / சரி', () => {
  const res = classifyGesture(
    buildHand({ thumbIndexTouch: true, middle: true, ring: true, pinky: true }),
  );
  assert.equal(res.gesture, 'OK Sign');
  assert.equal(res.english, 'Okay');
  assert.equal(res.tamil, 'சரி');
});

test('classifies Pinch -> Help / உதவி', () => {
  const res = classifyGesture(buildHand({ thumbIndexTouch: true }));
  assert.equal(res.gesture, 'Pinch');
  assert.equal(res.english, 'Help');
  assert.equal(res.tamil, 'உதவி');
});

test('returns Unknown for empty or incomplete landmarks', () => {
  assert.equal(classifyGesture([]).gesture, 'Unknown');
  assert.equal(classifyGesture([lm(0, 0)]).gesture, 'Unknown');
});

test('GestureSmoother requires consecutive frames and resets cleanly', () => {
  const smoother = new GestureSmoother(3);
  const vSign = classifyGesture(buildHand({ index: true, middle: true }));

  const step1 = smoother.update(vSign);
  assert.equal(step1.gesture, 'Unknown');
  assert.equal(step1.status, 'Detecting');

  const step2 = smoother.update(vSign);
  assert.equal(step2.gesture, 'Unknown');
  assert.equal(step2.status, 'Detecting');

  const step3 = smoother.update(vSign);
  assert.equal(step3.gesture, 'V Sign');
  assert.equal(step3.status, 'Stable');

  const resetRes = smoother.reset();
  assert.equal(resetRes.gesture, 'Unknown');
  assert.equal(resetRes.status, 'Unknown');
});

test('supports mirrored (left/right) hand coordinates', () => {
  const rightHand = buildHand({ thumb: true, index: true, middle: true, ring: true, pinky: true });
  const leftHand = rightHand.map((p) => ({ ...p, x: 1 - p.x }));
  assert.equal(classifyGesture(leftHand).gesture, 'Open Palm');
});
