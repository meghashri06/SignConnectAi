import type { NormalizedLandmark } from '@mediapipe/tasks-vision';

export type GestureName =
  | 'Open Palm'
  | 'Closed Fist'
  | 'Thumbs Up'
  | 'Thumbs Down'
  | 'Index Finger Up'
  | 'V Sign'
  | 'Three Fingers'
  | 'Four Fingers'
  | 'OK Sign'
  | 'Pinch'
  | 'Unknown';

export type RecognitionStatus = 'Detecting' | 'Stable' | 'Unknown';

export interface GestureClassificationResult {
  gesture: GestureName;
  english: string | null;
  tamil: string | null;
  matched: boolean;
  status?: RecognitionStatus;
}

const GESTURE_TRANSLATIONS: Record<
  Exclude<GestureName, 'Unknown'>,
  { english: string; tamil: string }
> = {
  'Open Palm': { english: 'Hello', tamil: 'வணக்கம்' },
  'Closed Fist': { english: 'Stop', tamil: 'நிறுத்து' },
  'Thumbs Up': { english: 'Yes', tamil: 'ஆம்' },
  'Thumbs Down': { english: 'No', tamil: 'இல்லை' },
  'Index Finger Up': { english: 'One', tamil: 'ஒன்று' },
  'V Sign': { english: 'Two', tamil: 'இரண்டு' },
  'Three Fingers': { english: 'Three', tamil: 'மூன்று' },
  'Four Fingers': { english: 'Four', tamil: 'நான்கு' },
  'OK Sign': { english: 'Okay', tamil: 'சரி' },
  Pinch: { english: 'Help', tamil: 'உதவி' },
};

const UNKNOWN_RESULT: GestureClassificationResult = {
  gesture: 'Unknown',
  english: null,
  tamil: null,
  matched: false,
};

function makeResult(gesture: Exclude<GestureName, 'Unknown'>): GestureClassificationResult {
  const translation = GESTURE_TRANSLATIONS[gesture];
  return {
    gesture,
    english: translation.english,
    tamil: translation.tamil,
    matched: true,
  };
}

interface Point2D {
  x: number;
  y: number;
}

function distance2D(a: Point2D, b: Point2D): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

/**
 * Normalizes 21 MediaPipe hand landmarks relative to the wrist (index 0)
 * and hand scale (distance from wrist 0 to middle finger MCP 9).
 */
function normalizeLandmarks(landmarks: NormalizedLandmark[]): Point2D[] {
  const wrist = landmarks[0];
  const middleMcp = landmarks[9];
  const scale = Math.max(distance2D(wrist, middleMcp), 1e-5);

  return landmarks.map((lm) => ({
    x: (lm.x - wrist.x) / scale,
    y: (lm.y - wrist.y) / scale,
  }));
}

/**
 * Checks whether a non-thumb finger is extended by comparing wrist-to-tip
 * distance against wrist-to-PIP distance in normalized space.
 */
function isFingerExtended(
  norm: Point2D[],
  tipIdx: number,
  pipIdx: number,
  mcpIdx: number,
): boolean {
  const wrist = norm[0];
  const tipDist = distance2D(wrist, norm[tipIdx]);
  const pipDist = distance2D(wrist, norm[pipIdx]);
  const mcpDist = distance2D(wrist, norm[mcpIdx]);
  return tipDist > pipDist * 1.08 && tipDist > mcpDist * 1.25;
}

/**
 * Checks whether the thumb is extended away from the palm.
 * Works for both left and right hands by comparing tip-to-pinky-MCP
 * and tip-to-index-MCP distances.
 */
function isThumbExtended(norm: Point2D[]): boolean {
  const thumbTip = norm[4];
  const thumbIp = norm[3];
  const indexMcp = norm[5];
  const pinkyMcp = norm[17];

  const tipToPinky = distance2D(thumbTip, pinkyMcp);
  const ipToPinky = distance2D(thumbIp, pinkyMcp);
  const tipToIndexMcp = distance2D(thumbTip, indexMcp);

  return tipToPinky > ipToPinky * 1.1 && tipToIndexMcp > 0.45;
}

/**
 * Rule-based prototype classifier for 10 static hand gestures using
 * 21 MediaPipe hand landmarks.
 */
export function classifyGesture(
  landmarks: NormalizedLandmark[],
): GestureClassificationResult {
  if (!landmarks || landmarks.length < 21) {
    return UNKNOWN_RESULT;
  }

  const norm = normalizeLandmarks(landmarks);

  const thumbExtended = isThumbExtended(norm);
  const indexExtended = isFingerExtended(norm, 8, 6, 5);
  const middleExtended = isFingerExtended(norm, 12, 10, 9);
  const ringExtended = isFingerExtended(norm, 16, 14, 13);
  const pinkyExtended = isFingerExtended(norm, 20, 18, 17);

  // Thumb-index tip distance in normalized hand-scale units
  const thumbIndexDist = distance2D(norm[4], norm[8]);
  const isThumbIndexTouching = thumbIndexDist < 0.4;
  const indexTipDist = distance2D(norm[0], norm[8]);
  const indexMcpDist = distance2D(norm[0], norm[5]);

  // 1. OK Sign vs Pinch (both have thumb & index tips touching)
  if (isThumbIndexTouching) {
    if (middleExtended && ringExtended && pinkyExtended) {
      return makeResult('OK Sign');
    }
    // For Pinch, index tip is raised away from palm compared to a tight fist
    if (
      !middleExtended &&
      !ringExtended &&
      !pinkyExtended &&
      indexTipDist > indexMcpDist * 1.15
    ) {
      return makeResult('Pinch');
    }
  }

  // 2. Thumbs Up / Thumbs Down (only thumb extended, other 4 fingers folded)
  if (
    thumbExtended &&
    !indexExtended &&
    !middleExtended &&
    !ringExtended &&
    !pinkyExtended
  ) {
    // In image coordinates, smaller y is higher (up), larger y is lower (down).
    if (norm[4].y < -0.35 && Math.abs(norm[4].y) > Math.abs(norm[4].x) * 0.8) {
      return makeResult('Thumbs Up');
    }
    if (norm[4].y > 0.35 && Math.abs(norm[4].y) > Math.abs(norm[4].x) * 0.8) {
      return makeResult('Thumbs Down');
    }
  }

  // 3. Finger-count / open-closed static poses
  if (
    thumbExtended &&
    indexExtended &&
    middleExtended &&
    ringExtended &&
    pinkyExtended
  ) {
    return makeResult('Open Palm');
  }

  if (
    !thumbExtended &&
    indexExtended &&
    middleExtended &&
    ringExtended &&
    pinkyExtended
  ) {
    return makeResult('Four Fingers');
  }

  if (indexExtended && middleExtended && ringExtended && !pinkyExtended) {
    return makeResult('Three Fingers');
  }

  if (indexExtended && middleExtended && !ringExtended && !pinkyExtended) {
    return makeResult('V Sign');
  }

  if (indexExtended && !middleExtended && !ringExtended && !pinkyExtended) {
    return makeResult('Index Finger Up');
  }

  if (
    !thumbExtended &&
    !indexExtended &&
    !middleExtended &&
    !ringExtended &&
    !pinkyExtended
  ) {
    return makeResult('Closed Fist');
  }

  return UNKNOWN_RESULT;
}

/**
 * Smooths frame-by-frame gesture predictions by requiring N consecutive
 * identical classifications before updating the active output.
 */
export class GestureSmoother {
  private readonly requiredFrames: number;
  private candidate: GestureName = 'Unknown';
  private streak = 0;
  private stableResult: GestureClassificationResult = UNKNOWN_RESULT;

  constructor(requiredFrames = 5) {
    this.requiredFrames = requiredFrames;
  }

  update(result: GestureClassificationResult): GestureClassificationResult {
    if (result.gesture === this.candidate) {
      this.streak += 1;
    } else {
      this.candidate = result.gesture;
      this.streak = 1;
    }

    if (this.streak >= this.requiredFrames) {
      this.stableResult = {
        ...result,
        status: result.matched ? 'Stable' : 'Unknown',
      };
      return this.stableResult;
    }

    if (result.matched) {
      return {
        ...this.stableResult,
        status: 'Detecting',
      };
    }

    return {
      ...this.stableResult,
      status: this.stableResult.matched ? 'Stable' : 'Unknown',
    };
  }

  reset(): GestureClassificationResult {
    this.candidate = 'Unknown';
    this.streak = 0;
    this.stableResult = { ...UNKNOWN_RESULT, status: 'Unknown' };
    return this.stableResult;
  }
}
