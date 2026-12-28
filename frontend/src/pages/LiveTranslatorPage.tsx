import { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Camera,
  CameraOff,
  Check,
  Copy,
  Delete,
  Hand,
  HelpCircle,
  Info,
  Loader2,
  Pause,
  Play,
  RotateCcw,
  Save,
  Square,
  Volume2,
} from 'lucide-react';
import {
  DrawingUtils,
  FilesetResolver,
  HandLandmarker,
  type NormalizedLandmark,
} from '@mediapipe/tasks-vision';
import { AppShell } from '../components/AppShell';
import {
  classifyGesture,
  GestureSmoother,
  type GestureClassificationResult,
} from '../utils/gestureClassifier';
import { addTranslationHistory } from '../utils/translationHistory';

type CameraStatus = 'idle' | 'starting' | 'active' | 'error';
type ModelStatus = 'idle' | 'loading' | 'ready' | 'error';

/**
 * Official MediaPipe Hand Landmarker model & WASM assets.
 * Model source: Google MediaPipe Models (float16, v1)
 * WASM source: jsDelivr CDN for @mediapipe/tasks-vision
 */
const MEDIAPIPE_WASM_URL =
  'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision/wasm';
const HAND_LANDMARKER_MODEL_URL =
  'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task';

export function LiveTranslatorPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const handLandmarkerRef = useRef<HandLandmarker | null>(null);
  const animationFrameRef = useRef<number | null>(null);
  const lastVideoTimeRef = useRef<number>(-1);
  const smootherRef = useRef<GestureSmoother>(new GestureSmoother(5));
  const lastSavedGestureRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [cameraStatus, setCameraStatus] = useState<CameraStatus>('idle');
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [modelStatus, setModelStatus] = useState<ModelStatus>('idle');
  const [modelError, setModelError] = useState<string | null>(null);
  const [landmarks, setLandmarks] = useState<NormalizedLandmark[]>([]);
  const [handedness, setHandedness] = useState<string | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [autoSpeakMode, setAutoSpeakMode] = useState<'off' | 'en' | 'ta'>('en');
  const [englishSentence, setEnglishSentence] = useState<string>('');
  const [tamilSentence, setTamilSentence] = useState<string>('');
  const [copiedSentence, setCopiedSentence] = useState(false);
  const [gestureResult, setGestureResult] = useState<GestureClassificationResult>({
    gesture: 'Unknown',
    english: null,
    tamil: null,
    matched: false,
  });

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    if (!speechSupported) return;
    const loadVoices = () => {
      const available = window.speechSynthesis.getVoices();
      if (available.length > 0) {
        setVoices(available);
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', loadVoices);
    };
  }, [speechSupported]);

  const speakText = useCallback(
    (text: string | null, lang: 'en-IN' | 'ta-IN') => {
      if (!text) return;
      if (!speechSupported) {
        setSpeechError('Text-to-speech is not supported in this browser.');
        return;
      }

      const currentVoices =
        voices.length > 0 ? voices : window.speechSynthesis.getVoices();

      if (lang === 'ta-IN') {
        const tamilVoice =
          currentVoices.find((v) => v.lang.toLowerCase() === 'ta-in') ??
          currentVoices.find((v) => v.lang.toLowerCase().startsWith('ta'));

        if (!tamilVoice) {
          // Fallback to browser Audio TTS when no local Tamil voice is installed
          setSpeechError(null);
          window.speechSynthesis.cancel();
          if (audioRef.current) {
            audioRef.current.pause();
            audioRef.current = null;
          }
          const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(
            text,
          )}&tl=ta&client=tw-ob`;
          const audio = new Audio(ttsUrl);
          audioRef.current = audio;
          audio.onplay = () => {
            setIsSpeaking(true);
            setIsPaused(false);
          };
          audio.onended = () => {
            setIsSpeaking(false);
            setIsPaused(false);
            audioRef.current = null;
          };
          audio.onerror = () => {
            setIsSpeaking(false);
            setIsPaused(false);
            audioRef.current = null;
            setSpeechError(
              'No Tamil (ta-IN) voice is installed in Windows/Chrome, and online Tamil TTS fallback failed. Please install a Tamil TTS voice in Windows Settings → Time & Language → Speech.',
            );
          };
          audio.play().catch(() => {
            setIsSpeaking(false);
            setIsPaused(false);
            audioRef.current = null;
            setSpeechError(
              'Unable to play Tamil audio. Click the Speak button directly or install a Tamil TTS voice in Windows Settings.',
            );
          });
          return;
        }

        setSpeechError(null);
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.voice = tamilVoice;
        utterance.lang = tamilVoice.lang || 'ta-IN';
        utterance.onstart = () => {
          setIsSpeaking(true);
          setIsPaused(false);
        };
        utterance.onend = () => {
          setIsSpeaking(false);
          setIsPaused(false);
        };
        utterance.onerror = () => {
          setIsSpeaking(false);
          setIsPaused(false);
          setSpeechError('Unable to play Tamil speech on this device.');
        };
        window.speechSynthesis.speak(utterance);
        return;
      }

      // English speech (en-IN preferred, fallback to any en voice)
      const englishVoice =
        currentVoices.find((v) => v.lang.toLowerCase() === 'en-in') ??
        currentVoices.find((v) => v.lang.toLowerCase().startsWith('en'));

      setSpeechError(null);
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      if (englishVoice) {
        utterance.voice = englishVoice;
      }
      utterance.lang = englishVoice?.lang || 'en-IN';
      utterance.onstart = () => {
        setIsSpeaking(true);
        setIsPaused(false);
      };
      utterance.onend = () => {
        setIsSpeaking(false);
        setIsPaused(false);
      };
      utterance.onerror = () => {
        setIsSpeaking(false);
        setIsPaused(false);
        setSpeechError('Unable to play English speech on this device.');
      };
      window.speechSynthesis.speak(utterance);
    },
    [speechSupported, voices],
  );

  const recognizedGesture = gestureResult.matched ? gestureResult.gesture : null;
  const englishText = gestureResult.english;
  const tamilText = gestureResult.tamil;

  const clearCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, []);

  const stopDetectionLoop = useCallback(() => {
    if (animationFrameRef.current !== null) {
      cancelAnimationFrame(animationFrameRef.current);
      animationFrameRef.current = null;
    }
    lastVideoTimeRef.current = -1;
    lastSavedGestureRef.current = null;
    clearCanvas();
    setLandmarks([]);
    setHandedness(null);
    setGestureResult(smootherRef.current.reset());
  }, [clearCanvas]);

  const initHandLandmarker = useCallback(async (): Promise<HandLandmarker | null> => {
    if (handLandmarkerRef.current) {
      return handLandmarkerRef.current;
    }
    setModelStatus('loading');
    setModelError(null);
    try {
      const vision = await FilesetResolver.forVisionTasks(MEDIAPIPE_WASM_URL);
      const landmarker = await HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: HAND_LANDMARKER_MODEL_URL,
          delegate: 'GPU',
        },
        runningMode: 'VIDEO',
        numHands: 1,
      });
      handLandmarkerRef.current = landmarker;
      setModelStatus('ready');
      return landmarker;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to load MediaPipe Hand Landmarker model.';
      setModelError(message);
      setModelStatus('error');
      return null;
    }
  }, []);

  const runDetectionLoop = useCallback(() => {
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

          setLandmarks(handLandmarks);
          const detectedHand = results.handedness?.[0]?.[0]?.categoryName ?? null;
          setHandedness(detectedHand);
          const rawResult = classifyGesture(handLandmarks);
          const smoothed = smootherRef.current.update(rawResult);
          setGestureResult(smoothed);

          if (
            smoothed.matched &&
            smoothed.english &&
            smoothed.tamil &&
            lastSavedGestureRef.current !== smoothed.gesture
          ) {
            lastSavedGestureRef.current = smoothed.gesture;
            setEnglishSentence((prev) =>
              prev.trim().length === 0
                ? smoothed.english!
                : prev.endsWith(' ')
                  ? `${prev}${smoothed.english!}`
                  : `${prev} ${smoothed.english!}`,
            );
            setTamilSentence((prev) =>
              prev.trim().length === 0
                ? smoothed.tamil!
                : prev.endsWith(' ')
                  ? `${prev}${smoothed.tamil!}`
                  : `${prev} ${smoothed.tamil!}`,
            );
            if (autoSpeakMode === 'en') {
              speakText(smoothed.english, 'en-IN');
            } else if (autoSpeakMode === 'ta') {
              speakText(smoothed.tamil, 'ta-IN');
            }
            addTranslationHistory({
              gestureLabel: smoothed.gesture,
              englishText: smoothed.english,
              tamilText: smoothed.tamil,
              confidence: 1,
              language: 'Both',
            });
          } else if (!smoothed.matched) {
            lastSavedGestureRef.current = null;
          }
        } else {
          setLandmarks([]);
          setHandedness(null);
          lastSavedGestureRef.current = null;
          setGestureResult(smootherRef.current.reset());
        }
      }
    }

    animationFrameRef.current = requestAnimationFrame(runDetectionLoop);
  }, [autoSpeakMode, speakText]);

  const stopCamera = () => {
    stopDetectionLoop();
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraStatus('idle');
    setCameraError(null);
  };

  const startCamera = async () => {
    setCameraError(null);
    setCameraStatus('starting');
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Camera API is not supported in this browser.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
      }
      setCameraStatus('active');

      const landmarker = await initHandLandmarker();
      if (landmarker && streamRef.current) {
        animationFrameRef.current = requestAnimationFrame(runDetectionLoop);
      }
    } catch (err) {
      let message = 'Unable to access camera. Please check permissions.';
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          message = 'Camera permission denied. Please allow camera access in your browser.';
        } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
          message = 'No camera device found. Please connect a webcam and try again.';
        } else {
          message = err.message || message;
        }
      } else if (err instanceof Error) {
        message = err.message;
      }
      setCameraError(message);
      setCameraStatus('error');
    }
  };

  useEffect(() => {
    return () => {
      if (animationFrameRef.current !== null) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }
      if (handLandmarkerRef.current) {
        handLandmarkerRef.current.close();
        handLandmarkerRef.current = null;
      }
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const stopSpeech = () => {
    if (speechSupported) {
      window.speechSynthesis.cancel();
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const pauseSpeech = () => {
    if (!isSpeaking) return;
    if (audioRef.current) {
      audioRef.current.pause();
    } else if (speechSupported) {
      window.speechSynthesis.pause();
    }
    setIsPaused(true);
  };

  const resumeSpeech = () => {
    if (!isPaused) return;
    if (audioRef.current) {
      audioRef.current.play().catch(() => {});
    } else if (speechSupported) {
      window.speechSynthesis.resume();
    }
    setIsPaused(false);
  };

  const handleClearSentence = () => {
    setEnglishSentence('');
    setTamilSentence('');
    setCopiedSentence(false);
    stopSpeech();
  };

  const handleBackspaceSentence = () => {
    const removeLastWord = (text: string) =>
      text.trimEnd().replace(/\S+$/, '').trimEnd();
    setEnglishSentence((prev) => removeLastWord(prev));
    setTamilSentence((prev) => removeLastWord(prev));
  };

  const handleAppendPunctuation = (mark: '.' | '?' | ' ') => {
    const appendMark = (text: string) => {
      if (mark === ' ') {
        return text.length === 0 || text.endsWith(' ') ? text : `${text} `;
      }
      const trimmed = text.trimEnd();
      return trimmed.length === 0 ? '' : `${trimmed}${mark} `;
    };
    setEnglishSentence((prev) => appendMark(prev));
    setTamilSentence((prev) => appendMark(prev));
  };

  const handleCopySentence = async () => {
    const combined = [englishSentence.trim(), tamilSentence.trim()]
      .filter(Boolean)
      .join('\n');
    if (!combined || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedSentence(true);
      setTimeout(() => setCopiedSentence(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleSaveSentenceToHistory = () => {
    const en = englishSentence.trim();
    const ta = tamilSentence.trim();
    if (!en && !ta) return;
    addTranslationHistory({
      gestureLabel: 'Sentence',
      englishText: en || '-',
      tamilText: ta || '-',
      confidence: 1,
      language: en && ta ? 'Both' : en ? 'English' : 'Tamil',
    });
  };

  const wordCount = englishSentence.trim()
    ? englishSentence.trim().split(/\s+/).length
    : 0;

  const handleClearTranslation = () => {
    lastSavedGestureRef.current = null;
    setGestureResult(smootherRef.current.reset());
    stopSpeech();
  };

  return (
    <AppShell
      title="Live Translator"
      subtitle="Camera preview interface — AI gesture recognition will connect in Phase 4"
    >
      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
        <div>
          <p className="font-semibold">MediaPipe Hand Landmarker Active</p>
          <p className="mt-0.5 text-xs text-blue-700 sm:text-sm">
            Real-time 21-point hand landmark detection is enabled. Gesture classification for 10
            static ISL classes will be added in the next step.
          </p>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Camera Preview Column */}
        <div className="lg:col-span-7">
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-3.5">
              <div className="flex items-center gap-2.5">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    cameraStatus === 'active'
                      ? 'animate-pulse bg-emerald-500'
                      : cameraStatus === 'error'
                        ? 'bg-red-500'
                        : 'bg-slate-300'
                  }`}
                />
                <span className="text-sm font-semibold text-slate-800">
                  {cameraStatus === 'active'
                    ? modelStatus === 'loading'
                      ? 'Camera Active — Loading Hand Model...'
                      : modelStatus === 'error'
                        ? 'Camera Active — Model Error'
                        : 'Camera Active — Hand Landmarker Ready'
                    : cameraStatus === 'starting'
                      ? 'Starting Camera...'
                      : cameraStatus === 'error'
                        ? 'Camera Error'
                        : 'Camera Off'}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {cameraStatus !== 'active' ? (
                  <button
                    type="button"
                    onClick={startCamera}
                    disabled={cameraStatus === 'starting'}
                    className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-60 sm:text-sm"
                  >
                    <Camera className="h-4 w-4" />
                    <span>Start Camera</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopCamera}
                    className="inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-red-700 sm:text-sm"
                  >
                    <CameraOff className="h-4 w-4" />
                    <span>Stop Camera</span>
                  </button>
                )}
              </div>
            </div>

            <div className="relative aspect-video w-full bg-slate-900">
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className={`h-full w-full -scale-x-100 object-cover ${
                  cameraStatus === 'active' ? 'block' : 'hidden'
                }`}
              />
              <canvas
                ref={canvasRef}
                className={`pointer-events-none absolute inset-0 h-full w-full -scale-x-100 object-cover ${
                  cameraStatus === 'active' ? 'block' : 'hidden'
                }`}
              />

              {cameraStatus !== 'active' && (
                <div className="flex h-full flex-col items-center justify-center p-6 text-center text-slate-300">
                  {cameraStatus === 'error' ? (
                    <>
                      <AlertTriangle className="mb-3 h-10 w-10 text-amber-400" />
                      <p className="text-sm font-medium text-white">Camera Access Failed</p>
                      <p className="mt-1 max-w-sm text-xs text-slate-400">{cameraError}</p>
                    </>
                  ) : (
                    <>
                      <CameraOff className="mb-3 h-10 w-10 text-slate-500" />
                      <p className="text-sm font-medium text-white">Camera preview is off</p>
                      <p className="mt-1 text-xs text-slate-400">
                        Click &ldquo;Start Camera&rdquo; to enable your webcam.
                      </p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Translation Output Column */}
        <div className="space-y-4 lg:col-span-5">
          {/* Hand Detection & 21 Landmarks Status */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Hand Detection (MediaPipe)
              </span>
              <span
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                  modelStatus === 'ready'
                    ? 'bg-emerald-50 text-emerald-700'
                    : modelStatus === 'loading'
                      ? 'bg-blue-50 text-blue-700'
                      : modelStatus === 'error'
                        ? 'bg-red-50 text-red-700'
                        : 'bg-slate-100 text-slate-600'
                }`}
              >
                {modelStatus === 'loading' && <Loader2 className="h-3 w-3 animate-spin" />}
                Model: {modelStatus}
              </span>
            </div>

            {modelStatus === 'error' && modelError && (
              <p className="mt-2 rounded-lg bg-red-50 p-2.5 text-xs text-red-700">
                {modelError}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Hand
                  className={`h-5 w-5 ${
                    landmarks.length > 0 ? 'text-emerald-600' : 'text-slate-400'
                  }`}
                />
                <span className="text-sm font-semibold text-slate-800">
                  {landmarks.length > 0
                    ? `Hand Detected (${handedness ?? 'Unknown'} • ${landmarks.length} landmarks)`
                    : 'No hand detected — show one hand clearly in front of the camera'}
                </span>
              </div>
            </div>

            {landmarks.length > 0 && (
              <div className="mt-3 max-h-36 overflow-y-auto rounded-xl border border-slate-100 bg-slate-50 p-2.5 font-mono text-[11px] text-slate-600">
                <div className="grid grid-cols-2 gap-x-3 gap-y-1 sm:grid-cols-3">
                  {landmarks.map((lm, idx) => (
                    <div key={idx} className="truncate">
                      <span className="font-semibold text-slate-800">#{idx}</span> ({lm.x.toFixed(2)},{' '}
                      {lm.y.toFixed(2)}, {lm.z.toFixed(2)})
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recognized Gesture & Confidence */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                Recognized Gesture
              </span>
              <div className="flex items-center gap-2">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
                    gestureResult.status === 'Stable' || gestureResult.matched
                      ? 'bg-emerald-50 text-emerald-700'
                      : gestureResult.status === 'Detecting'
                        ? 'bg-amber-50 text-amber-700'
                        : 'bg-slate-100 text-slate-600'
                  }`}
                >
                  {gestureResult.status ?? (gestureResult.matched ? 'Stable' : 'Unknown')}
                </span>
                {gestureResult.matched && (
                  <button
                    type="button"
                    onClick={handleClearTranslation}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-0.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
              </div>
            </div>

            <div className="mt-3 flex items-center gap-3">
              {recognizedGesture ? (
                <p className="text-2xl font-bold text-slate-900">{recognizedGesture}</p>
              ) : (
                <div className="flex items-center gap-2 text-slate-500">
                  <HelpCircle className="h-5 w-5 text-slate-400" />
                  <span className="text-sm font-medium">
                    Unknown / Waiting for gesture input
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* English Translation Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-blue-600 uppercase">
                English Translation
              </span>
              <button
                type="button"
                disabled={!englishText}
                onClick={() => speakText(englishText, 'en-IN')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Speak</span>
              </button>
            </div>
            <p className="mt-3 min-h-[3rem] text-lg font-semibold text-slate-900">
              {englishText ?? (
                <span className="text-sm font-normal text-slate-400">
                  No English translation yet.
                </span>
              )}
            </p>
          </div>

          {/* Tamil Translation Card */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold tracking-wider text-indigo-600 uppercase">
                Tamil Translation (தமிழ்)
              </span>
              <button
                type="button"
                disabled={!tamilText}
                onClick={() => speakText(tamilText, 'ta-IN')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Volume2 className="h-3.5 w-3.5" />
                <span>Speak</span>
              </button>
            </div>
            <p className="mt-3 min-h-[3rem] text-lg font-semibold text-slate-900">
              {tamilText ?? (
                <span className="text-sm font-normal text-slate-400">
                  No Tamil translation yet.
                </span>
              )}
            </p>
          </div>

          {/* Advanced Sentence Builder & Auto-Speak Controls */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold tracking-wider text-slate-500 uppercase">
                  Sentence Builder
                </span>
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                  {wordCount} {wordCount === 1 ? 'word' : 'words'}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                {(['off', 'en', 'ta'] as const).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setAutoSpeakMode(mode)}
                    className={`rounded-lg px-2 py-1 text-xs font-medium transition-colors ${
                      autoSpeakMode === mode
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {mode === 'off' ? 'Auto: Off' : mode === 'en' ? 'Auto: EN' : 'Auto: TA'}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-3 space-y-3">
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="english-sentence-input"
                    className="text-xs font-semibold text-blue-600"
                  >
                    English Sentence
                  </label>
                  <button
                    type="button"
                    disabled={!englishSentence.trim()}
                    onClick={() => speakText(englishSentence.trim(), 'en-IN')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Speak EN</span>
                  </button>
                </div>
                <textarea
                  id="english-sentence-input"
                  rows={2}
                  value={englishSentence}
                  onChange={(e) => setEnglishSentence(e.target.value)}
                  placeholder="Recognized English words will appear here..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white"
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label
                    htmlFor="tamil-sentence-input"
                    className="text-xs font-semibold text-indigo-600"
                  >
                    Tamil Sentence (தமிழ்)
                  </label>
                  <button
                    type="button"
                    disabled={!tamilSentence.trim()}
                    onClick={() => speakText(tamilSentence.trim(), 'ta-IN')}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Volume2 className="h-3 w-3" />
                    <span>Speak TA</span>
                  </button>
                </div>
                <textarea
                  id="tamil-sentence-input"
                  rows={2}
                  value={tamilSentence}
                  onChange={(e) => setTamilSentence(e.target.value)}
                  placeholder="Recognized Tamil words will appear here..."
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                disabled={!englishSentence && !tamilSentence}
                onClick={handleBackspaceSentence}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Delete className="h-3.5 w-3.5" />
                <span>Backspace</span>
              </button>
              <button
                type="button"
                onClick={() => handleAppendPunctuation(' ')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Space
              </button>
              <button
                type="button"
                disabled={!englishSentence.trim() && !tamilSentence.trim()}
                onClick={() => handleAppendPunctuation('.')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                .
              </button>
              <button
                type="button"
                disabled={!englishSentence.trim() && !tamilSentence.trim()}
                onClick={() => handleAppendPunctuation('?')}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                ?
              </button>
              <button
                type="button"
                disabled={!englishSentence.trim() && !tamilSentence.trim()}
                onClick={handleCopySentence}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {copiedSentence ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                <span>{copiedSentence ? 'Copied' : 'Copy'}</span>
              </button>
              <button
                type="button"
                disabled={!englishSentence.trim() && !tamilSentence.trim()}
                onClick={handleSaveSentenceToHistory}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Save className="h-3.5 w-3.5" />
                <span>Save</span>
              </button>
              {(englishSentence || tamilSentence) && (
                <button
                  type="button"
                  onClick={handleClearSentence}
                  className="inline-flex items-center gap-1 rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-medium text-red-700 hover:bg-red-100"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Clear Sentence</span>
                </button>
              )}
            </div>
          </div>

          {(isSpeaking || speechError || !speechSupported) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3 text-xs shadow-xs">
              <span className={speechError ? 'text-red-600' : 'text-slate-600'}>
                {!speechSupported
                  ? 'Text-to-speech is unavailable in this browser.'
                  : speechError
                    ? speechError
                    : isPaused
                      ? 'Speech paused.'
                      : 'Speaking translation...'}
              </span>
              {isSpeaking && (
                <div className="flex items-center gap-1.5">
                  {!isPaused ? (
                    <button
                      type="button"
                      onClick={pauseSpeech}
                      className="inline-flex items-center gap-1 rounded-lg bg-amber-50 px-2.5 py-1 font-semibold text-amber-700 hover:bg-amber-100"
                    >
                      <Pause className="h-3 w-3" />
                      <span>Pause</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={resumeSpeech}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100"
                    >
                      <Play className="h-3 w-3" />
                      <span>Resume</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={stopSpeech}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-50 px-2.5 py-1 font-semibold text-red-700 hover:bg-red-100"
                  >
                    <Square className="h-3 w-3" />
                    <span>Stop</span>
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
