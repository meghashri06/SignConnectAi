import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Globe,
  Hand,
  Languages,
  ShieldCheck,
  Sparkles,
  Volume2,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';

export function LandingPage() {
  const steps = [
    {
      step: '01',
      title: 'Capture Hand Gestures',
      description:
        'Use your device webcam or mobile camera to stream Indian Sign Language (ISL) gestures in real time.',
      icon: Camera,
    },
    {
      step: '02',
      title: 'AI Landmark Analysis',
      description:
        'MediaPipe extracts 21-point hand landmarks and our PyTorch LSTM model classifies spatial-temporal sequences.',
      icon: Sparkles,
    },
    {
      step: '03',
      title: 'Bilingual Text & Speech',
      description:
        'Instantly receive accurate English and Tamil text translations with natural Text-to-Speech audio output.',
      icon: Volume2,
    },
  ];

  const features = [
    {
      title: 'Real-Time Camera Interface',
      description: 'Low-latency webcam preview designed for natural, continuous sign language communication.',
      icon: Camera,
    },
    {
      title: 'English & Tamil Output',
      description: 'Dual-language translation bridging regional and global communication barriers seamlessly.',
      icon: Languages,
    },
    {
      title: 'Accessible Speech Synthesis',
      description: 'One-click Text-to-Speech playback for both English and Tamil translations.',
      icon: Volume2,
    },
    {
      title: 'Privacy-First Architecture',
      description: 'Designed to process hand landmarks rather than storing raw video streams.',
      icon: ShieldCheck,
    },
  ];

  return (
    <div className="min-h-screen bg-white text-slate-900">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-white py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3.5 py-1.5 text-xs font-semibold text-blue-700">
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI-Powered Indian Sign Language Translator</span>
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
              Bridging Silence with{' '}
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                Intelligent Translation
              </span>
            </h1>
            <p className="mt-6 text-lg leading-relaxed text-slate-600 sm:text-xl">
              SignConnect AI converts Indian Sign Language (ISL) hand gestures into{' '}
              <strong className="font-semibold text-slate-800">English</strong> and{' '}
              <strong className="font-semibold text-slate-800">Tamil</strong> text and speech—empowering
              inclusive communication across web and mobile.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link
                to="/dashboard"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-md shadow-blue-600/20 transition-all hover:bg-blue-700 sm:w-auto"
              >
                <span>Get Started</span>
                <ArrowRight className="h-4.5 w-4.5" />
              </Link>
              <Link
                to="/translator"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-base font-semibold text-slate-700 transition-colors hover:bg-slate-50 sm:w-auto"
              >
                <Camera className="h-4.5 w-4.5 text-blue-600" />
                <span>Open Live Translator</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-slate-100 bg-slate-50/60 py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">How It Works</h2>
            <p className="mt-3 text-base text-slate-600">
              A streamlined three-step pipeline from hand gesture capture to bilingual speech.
            </p>
          </div>
          <div className="mt-14 grid gap-8 md:grid-cols-3">
            {steps.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.step}
                  className="relative rounded-2xl border border-slate-200 bg-white p-7 shadow-xs transition-all hover:-translate-y-0.5 hover:shadow-md"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className="text-sm font-bold text-indigo-400">{item.step}</span>
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Built for Accessibility & Speed
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Designed as a modern assistive technology platform with clean, responsive workflows.
            </p>
          </div>
          <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feat) => {
              const Icon = feat.icon;
              return (
                <div
                  key={feat.title}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition-shadow hover:shadow-sm"
                >
                  <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-slate-900">{feat.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{feat.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Supported Languages */}
      <section id="languages" className="border-t border-slate-100 bg-gradient-to-r from-blue-600 to-indigo-700 py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold">
                <Globe className="h-3.5 w-3.5" />
                <span>Multilingual Support</span>
              </div>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                Indian Sign Language to English & Tamil
              </h2>
              <p className="mt-4 text-base leading-relaxed text-blue-100">
                SignConnect AI focuses on regional inclusivity by translating recognized ISL gestures
                simultaneously into English and Tamil text, paired with audio playback.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>English</span>
                </div>
                <p className="mt-2 text-2xl font-bold">“Hello, how are you?”</p>
                <p className="mt-1 text-xs text-blue-200">Text & Speech Output</p>
              </div>
              <div className="rounded-2xl bg-white/10 p-6 backdrop-blur-xs">
                <div className="flex items-center gap-2 text-sm font-semibold text-blue-100">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>தமிழ் (Tamil)</span>
                </div>
                <p className="mt-2 text-2xl font-bold">“வணக்கம்”</p>
                <p className="mt-1 text-xs text-blue-200">Text & Speech Output</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">About SignConnect AI</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            SignConnect AI is an academic & assistive-technology initiative aimed at making everyday
            communication more accessible for the Deaf and Hard-of-Hearing community in India. Built
            with React, TypeScript, FastAPI, MediaPipe, and PyTorch LSTM.
          </p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-200 bg-slate-50 py-10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6 lg:px-8">
          <div className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white">
              <Hand className="h-4 w-4" />
            </div>
            <span className="text-sm font-bold text-slate-900">SignConnect AI</span>
          </div>
          <p className="text-xs text-slate-500">
            © {new Date().getFullYear()} SignConnect AI. Assistive ISL Translation Platform.
          </p>
        </div>
      </footer>
    </div>
  );
}
