import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  BookOpen,
  Camera,
  CameraOff,
  CheckCircle2,
  Info,
  RefreshCw,
  RotateCcw,
  Sparkles,
  XCircle,
} from 'lucide-react';
import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
} from '@mediapipe/tasks-vision';
import { AppShell } from '../components/AppShell';
import {
  classifyGesture,
  GestureSmoother,
  type GestureName,
} from '../utils/gestureClassifier';
import {
  getLearnedGestures,
  resetLearningProgress,
  toggleLearnedGesture,
} from '../utils/learningProgress';

interface DemoGestureLesson {
  gesture: Exclude<GestureName, 'Unknown'>;
  english: string;
  tamil: string;
  emoji: string;
  steps: string[];
}

const DEMO_LESSONS: DemoGestureLesson[] = [
  {
    gesture: 'Open Palm',
    english: 'Hello',
    tamil: 'வணக்கம்',
    emoji: '🖐️',
    steps: [
      'Hold your hand upright facing the camera.',
      'Extend all five fingers comfortably apart.',
    ],
  },
  {
    gesture: 'Closed Fist',
    english: 'Stop',
    tamil: 'நிறுத்து',
    emoji: '✊',
    steps: [
      'Curl all four fingers tightly into your palm.',
      'Tuck your thumb across the front of your fingers.',
    ],
  },
  {
    gesture: 'Thumbs Up',
    english: 'Yes',
    tamil: 'ஆம்',
    emoji: '👍',
    steps: [
      'Curl all four fingers into a fist.',
      'Point your thumb straight upward.',
    ],
  },
  {
    gesture: 'Thumbs Down',
    english: 'No',
    tamil: 'இல்லை',
    emoji: '👎',
    steps: [
      'Curl all four fingers into a fist.',
      'Point your thumb straight downward.',
    ],
  },
  {
    gesture: 'Index Finger Up',
    english: 'One',
    tamil: 'ஒன்று',
    emoji: '☝️',
    steps: [
      'Extend only your index finger upward.',
      'Keep your middle, ring, and pinky fingers folded.',
    ],
  },
  {
    gesture: 'V Sign',
    english: 'Two',
    tamil: 'இரண்டு',
    emoji: '✌️',
    steps: [
      'Extend your index and middle fingers in a V shape.',
      'Keep your ring and pinky fingers folded.',
    ],
  },
  {
    gesture: 'Three Fingers',
    english: 'Three',
    tamil: 'மூன்று',
    emoji: '🤟',
    steps: [
      'Extend your index, middle, and ring fingers.',
      'Keep your pinky finger folded.',
    ],
  },
  {
    gesture: 'Four Fingers',
    english: 'Four',
    tamil: 'நான்கு',
    emoji: '🖖',
    steps: [
      'Extend your index, middle, ring, and pinky fingers.',
      'Fold your thumb across your palm.',
    ],
  },
  {
    gesture: 'OK Sign',
    english: 'Okay',
    tamil: 'சரி',
    emoji: '👌',
    steps: [
      'Touch the tips of your thumb and index finger together.',
      'Keep your middle, ring, and pinky fingers extended.',
    ],
  },
  {
    gesture: 'Pinch',
    english: 'Help',
    tamil: 'உதவி',
    emoji: '🤏',
    steps: [
      'Touch the tips of your thumb and index finger together.',
      'Keep your middle, ring, and pinky fingers folded.',
    ],
  },
];

const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';
const HAND_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export function LearningPage() {
  const [learnedGestures, setLearnedGestures] = useState<string[]>(() =>
    getLearnedGestures(),
  );

  // Practice mode state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const smootherRef = useRef<GestureSmoother>(new GestureSmoother(5));
  const lastAttemptGestureRef = useRef<string | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [targetIndex, setTargetIndex] = useState<number>(() =>
    Math.floor(Math.random() * DEMO_LESSONS.length),
  );
  const [practiceFeedback, setPracticeFeedback] = useState<
    'idle' | 'no-hand' | 'correct' | 'try-again'
  >('idle');
  const [detectedLabel, setDetectedLabel] = useState<string>('None');
  const [correctAttempts, setCorrectAttempts] = useState(0);
  const [totalAttempts, setTotalAttempts] = useState(0);

  const targetLesson = DEMO_LESSONS[targetIndex];
  const progressPercent = Math.round(
    (learnedGestures.length / DEMO_LESSONS.length) * 100,
  );

  const handleToggleLearned = (gesture: string) => {
    setLearnedGestures(toggleLearnedGesture(gesture));
  };

  const handleResetProgress = () => {
    if (
      learnedGestures.length > 0 &&
      window.confirm('Reset all completed gesture lessons?')
    ) {
      setLearnedGestures(resetLearningProgress());
    }
  };

  const handleNextGesture = () => {
    let next = Math.floor(Math.random() * DEMO_LESSONS.length);
    if (DEMO_LESSONS.length > 1 && next === targetIndex) {
      next = (targetIndex + 1) % DEMO_LESSONS.length;
    }
    setTargetIndex(next);
    lastAttemptGestureRef.current = null;
    smootherRef.current.reset();
    setPracticeFeedback(cameraActive ? 'no-hand' : 'idle');
    setDetectedLabel('None');
  };

  const stopPracticeCamera = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    }
    lastVideoTimeRef.current = -1;
    lastAttemptGestureRef.current = null;
    smootherRef.current.reset();
    setCameraActive(false);
    setPracticeFeedback('idle');
    setDetectedLabel('None');
  }, []);

  const runPracticeLoop = useCallback(() => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    const landmarker = handLandmarkerRef.current;

    if (!video || !canvas || !landmarker || !streamRef.current) {
      return;
    }

    if (video.readyState >= 2 && video.currentTime !== lastVideoTimeRef.current) {
      lastVideoTimeRef.current = video.currentTime;
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
      }

      const results = landmarker.detectForVideo(video, performance.now());
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        if (results.landmarks && results.landmarks.length > 0) {
          const handLandmarks = results.landmarks[0];
          const drawingUtils = new DrawingUtils(ctx);
          drawingUtils.drawConnectors(handLandmarks, HandLandmarker.HAND_CONNECTIONS, {
            color: '#38bdf8',
            lineWidth: 3,
          });
          drawingUtils.drawLandmarks(handLandmarks, {
            color: '#2563eb',
            fillColor: '#ffffff',
            lineWidth: 2,
            radius: 4,
          });

          const smoothed = smootherRef.current.update(
            classifyGesture(handLandmarks),
          );
          if (smoothed.matched) {
            setDetectedLabel(smoothed.gesture);
            if (lastAttemptGestureRef.current !== smoothed.gesture) {
              lastAttemptGestureRef.current = smoothed.gesture;
              setTotalAttempts((prev) => prev + 1);
              if (smoothed.gesture === targetLesson.gesture) {
                setPracticeFeedback('correct');
                setCorrectAttempts((prev) => prev + 1);
              } else {
                setPracticeFeedback('try-again');
              }
            }
          }
        } else {
          lastAttemptGestureRef.current = null;
          smootherRef.current.reset();
          setPracticeFeedback('no-hand');
          setDetectedLabel('None');
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(runPracticeLoop);
  }, [targetLesson.gesture]);

  const startPracticeCamera = async () => {
    setCameraError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraActive(true);
      setPracticeFeedback('no-hand');

      if (!handLandmarkerRef.current) {
        const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
        handLandmarkerRef.current = await HandLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath: HAND_LANDMARKER_MODEL_URL,
            delegate: 'GPU',
          },
          runningMode: 'VIDEO',
          numHands: 1,
        });
      }

      animationFrameRef.current = requestAnimationFrame(runPracticeLoop);
    } catch (err) {
      setCameraError(
        err instanceof Error ? err.message : 'Unable to access webcam for practice.',
      );
      stopPracticeCamera();
    }
  };

  useEffect(() => {
    return () => {
      stopPracticeCamera();
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
        handLandmarkerRef.current = null;
      }
    };
  }, [stopPracticeCamera]);

  return (
    <AppShell
      title="ISL Learning Module"
      subtitle="Interactive demo gesture lessons and webcam practice"
    >
      {/* Demo Disclaimer */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
          <div>
            <p className="font-semibold">Demo Gesture Mappings</p>
            <p className="mt-0.5 text-xs text-blue-700 sm:text-sm">
              These 10 static gestures are demo mappings for prototype practice, not
              standardized Indian Sign Language (ISL) signs.
            </p>
          </div>
        </div>
        <Link
          to="/translator"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Camera className="h-4 w-4" />
          <span>Back to Live Translator</span>
        </Link>
      </div>

      {/* Learning Dashboard */}
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Total Demo Gestures</span>
            <BookOpen className="h-4 w-4 text-blue-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {DEMO_LESSONS.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Completed Lessons</span>
            <Award className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {learnedGestures.length} / {DEMO_LESSONS.length}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-slate-500 uppercase">
            <span>Learning Progress</span>
            <button
              type="button"
              onClick={handleResetProgress}
              disabled={learnedGestures.length === 0}
              className="inline-flex items-center gap-1 text-[11px] font-medium text-red-600 hover:underline disabled:opacity-40"
            >
              <RotateCcw className="h-3 w-3" />
              <span>Reset</span>
            </button>
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">{progressPercent}%</p>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Interactive Practice Mode */}
      <div className="mb-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Practice Mode</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
              Score: {correctAttempts} / {totalAttempts}
            </span>
            <button
              type="button"
              onClick={handleNextGesture}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Next Gesture</span>
            </button>
            {!cameraActive ? (
              <button
                type="button"
                onClick={startPracticeCamera}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
              >
                <Camera className="h-3.5 w-3.5" />
                <span>Start Practice</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={stopPracticeCamera}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-red-700"
              >
                <CameraOff className="h-3.5 w-3.5" />
                <span>Stop Practice</span>
              </button>
            )}
          </div>
        </div>

        <div className="mt-4 grid gap-6 md:grid-cols-12">
          <div className="relative aspect-video overflow-hidden rounded-xl bg-slate-900 md:col-span-6">
            <video
              ref={videoRef}
              autoPlay
              playsInline
              muted
              className={`h-full w-full -scale-x-100 object-cover ${
                cameraActive ? 'block' : 'hidden'
              }`}
            />
            <canvas
              ref={canvasRef}
              className={`pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover ${
                cameraActive ? 'block' : 'hidden'
              }`}
            />
            {!cameraActive && (
              <div className="flex h-full flex-col items-center justify-center p-4 text-center text-slate-300">
                <CameraOff className="mb-2 h-8 w-8 text-slate-500" />
                <p className="text-xs text-slate-400">
                  {cameraError ?? 'Click "Start Practice" to test this gesture.'}
                </p>
              </div>
            )}
          </div>

          <div className="flex flex-col justify-between space-y-4 md:col-span-6">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-4">
              <span className="text-xs font-semibold text-slate-500 uppercase">
                Perform This Gesture
              </span>
              <div className="mt-2 flex items-center gap-3">
                <span className="text-4xl">{targetLesson.emoji}</span>
                <div>
                  <p className="text-xl font-bold text-slate-900">
                    {targetLesson.gesture}
                  </p>
                  <p className="text-sm text-slate-600">
                    {targetLesson.english} • {targetLesson.tamil}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 p-4">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Feedback
              </p>
              <div className="mt-2 flex items-center gap-2">
                {practiceFeedback === 'correct' ? (
                  <>
                    <CheckCircle2 className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">
                      Correct! ({detectedLabel})
                    </span>
                  </>
                ) : practiceFeedback === 'try-again' ? (
                  <>
                    <XCircle className="h-5 w-5 text-amber-600" />
                    <span className="text-sm font-semibold text-amber-700">
                      Try Again — detected: {detectedLabel}
                    </span>
                  </>
                ) : practiceFeedback === 'no-hand' ? (
                  <span className="text-sm text-slate-500">
                    No Hand Detected — show your hand clearly.
                  </span>
                ) : (
                  <span className="text-sm text-slate-500">
                    Start Practice to begin.
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 10 Gesture Learning Cards */}
      <h2 className="mb-4 text-lg font-bold text-slate-900">
        Demo Gesture Lessons (10)
      </h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DEMO_LESSONS.map((lesson) => {
          const isLearned = learnedGestures.includes(lesson.gesture);
          return (
            <div
              key={lesson.gesture}
              className={`flex flex-col justify-between rounded-2xl border p-5 shadow-xs transition-colors ${
                isLearned
                  ? 'border-emerald-200 bg-emerald-50/40'
                  : 'border-slate-200 bg-white'
              }`}
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{lesson.emoji}</span>
                    <div>
                      <h3 className="text-base font-bold text-slate-900">
                        {lesson.gesture}
                      </h3>
                      <p className="text-xs font-medium text-blue-600">
                        {lesson.english} •{' '}
                        <span className="text-indigo-600">{lesson.tamil}</span>
                      </p>
                    </div>
                  </div>
                </div>

                <ul className="mt-3 list-disc space-y-1 pl-4 text-xs text-slate-600">
                  {lesson.steps.map((step, i) => (
                    <li key={i}>{step}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => handleToggleLearned(lesson.gesture)}
                className={`mt-4 inline-flex w-full items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold transition-colors ${
                  isLearned
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                    : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{isLearned ? 'Learned' : 'Mark as Learned'}</span>
              </button>
            </div>
          );
        })}
      </div>
    </AppShell>
  );
}
