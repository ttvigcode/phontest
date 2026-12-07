import React, { useState, useEffect, useRef } from 'react';
import { Play, Volume2, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TrialConfig, TrialResult } from '../types';
import { AUDIO_URLS } from '../constants';

export function TrialSequence({
  trials,
  isPractice,
  onSequenceComplete
}: {
  trials: TrialConfig[];
  isPractice: boolean;
  onSequenceComplete: (results: TrialResult[]) => void;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [listenCount, setListenCount] = useState(0);
  const [results, setResults] = useState<TrialResult[]>([]);
  const [feedback, setFeedback] = useState<{ show: boolean; isCorrect: boolean; result: TrialResult | null }>({ show: false, isCorrect: false, result: null });
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeVoiceName, setActiveVoiceName] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const [trialStartTime, setTrialStartTime] = useState<number>(Date.now());
  const [audioFinishTime, setAudioFinishTime] = useState<number | null>(null);

  // Force the browser to initialize its voice array early for TTS
  useEffect(() => {
    window.speechSynthesis.getVoices();
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = () => {
        window.speechSynthesis.getVoices();
      };
    }
  }, []);

  // Set initial times for each trial
  useEffect(() => {
    setTrialStartTime(Date.now());
    setAudioFinishTime(null);
  }, [currentIndex]);

  // Determine what type of audio is playing
  useEffect(() => {
    if (!isPractice) {
      setActiveVoiceName("Pre-recorded Database Match");
    } else {
      setActiveVoiceName(null);
    }
  }, [currentIndex, isPractice]);

  const trial = trials[currentIndex];

  const handleListen = () => {
    if (listenCount >= 3 || isPlaying || feedback.show) return;
    
    const audioText = trial.isMatch ? trial.word.correctAudio : trial.word.incorrectAudio;

    // Determine if we should use Pre-recorded Audio or TTS
    const driveUrl = !isPractice && AUDIO_URLS[audioText] ? AUDIO_URLS[audioText] : null;

    setIsPlaying(true);
    setListenCount((c) => c + 1);

    if (driveUrl) {
      // PLAY PRE-RECORDED AUDIO (Main Trials)
      window.speechSynthesis.cancel();
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      const newAudio = new Audio(driveUrl);
      audioRef.current = newAudio;
      
      newAudio.onended = () => {
        setIsPlaying(false);
        if (!audioFinishTime) setAudioFinishTime(Date.now());
      };
      newAudio.onerror = () => setIsPlaying(false);
      newAudio.play().catch((err) => {
        console.error("Audio playback blocked", err);
        setIsPlaying(false);
      });
      
    } else {
      // FALLBACK TO TTS (Practice Trials or missing audio)
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(audioText);
      
      const availableVoices = window.speechSynthesis.getVoices();
      let usVoices = availableVoices.filter(v => v.lang.replace('_', '-').toLowerCase().includes('en-us'));
      
      if (usVoices.length === 0) {
        usVoices = availableVoices.filter(v => v.lang.toLowerCase().startsWith('en'));
      }

      let sum = 0;
      for (let i = 0; i < trial.word.text.length; i++) {
          sum += trial.word.text.charCodeAt(i);
      }
      const seed = sum + (currentIndex * 13);
      let activeLabel = "Default OS Voice";

      if (usVoices.length > 0) {
        const voiceIndex = seed % usVoices.length;
        const selectedVoice = usVoices[voiceIndex];
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
        activeLabel = selectedVoice.name;
      } else {
        utterance.lang = 'en-US';
      }

      let trialPitch = 1.0;
      let trialRate = 1.0;
      let labelSuffix = "";

      if (isPractice) {
        const variations = [
          { pitch: 1.0, rate: 1.0, label: "Standard" },
          { pitch: 1.5, rate: 1.0, label: "High Pitch, Normal Speed" },
          { pitch: 1.5, rate: 0.85, label: "High Pitch, Slow Speed" },
          { pitch: 0.5, rate: 1.0, label: "Low Pitch, Normal Speed" },
          { pitch: 0.5, rate: 1.15, label: "Low Pitch, High Speed" }
        ];
        const v = variations[currentIndex % variations.length];
        trialPitch = v.pitch;
        trialRate = v.rate;
        labelSuffix = ` - ${v.label}`;
      } else {
        const pitches = [0.6, 0.8, 1.0, 1.2, 1.4];
        trialPitch = pitches[seed % pitches.length];
        const rates = [0.8, 0.9, 1.0];
        trialRate = rates[(seed * 7) % rates.length]; 
        labelSuffix = ` (Pitch: ${trialPitch.toFixed(1)}x, Speed: ${trialRate.toFixed(1)}x)`;
      }

      utterance.pitch = trialPitch;
      utterance.rate = trialRate;

      setActiveVoiceName(`${activeLabel}${labelSuffix}`);

      utterance.onend = () => {
        setIsPlaying(false);
        if (!audioFinishTime) setAudioFinishTime(Date.now());
      };
      utterance.onerror = () => setIsPlaying(false);

      (window as any)._utt = utterance; 
      window.speechSynthesis.speak(utterance);
    }
  };

  const handleAnswer = (answer: "Yes" | "No") => {
    const now = Date.now();
    const timeSpentMs = now - trialStartTime;
    const reactionTimeMs = audioFinishTime ? now - audioFinishTime : 0;

    const isCorrect = (trial.isMatch && answer === "Yes") || (!trial.isMatch && answer === "No");
    const newResult: TrialResult = {
      wordItem: trial.word,
      isMatch: trial.isMatch,
      presentedAudio: trial.isMatch ? trial.word.correctAudio : trial.word.incorrectAudio,
      studentAnswer: answer,
      isCorrect,
      listenCount,
      reactionTimeMs,
      timeSpentMs
    };

    const nextResults = [...results, newResult];
    setResults(nextResults);

    if (isPractice) {
      setFeedback({ show: true, isCorrect, result: newResult });
    } else {
      setTimeout(() => handleNext(nextResults), 300);
    }
  };

  const handleNext = (currentResults: TrialResult[]) => {
    if (currentIndex + 1 >= trials.length) {
      onSequenceComplete(currentResults);
    } else {
      setCurrentIndex((i) => i + 1);
      setListenCount(0);
      setFeedback({ show: false, isCorrect: false, result: null });
    }
  };

  if (!trial) return null;

  const canListen = listenCount < 3 && !isPlaying;
  const canAnswer = listenCount > 0 && !isPlaying && !feedback.show;

  return (
    <div className="max-w-2xl mx-auto p-4 w-full h-full flex flex-col justify-center">
      <div className="mb-6 flex items-center justify-between text-sm font-semibold text-slate-500 bg-slate-100 px-4 py-2 rounded-full shadow-inner">
        <span>{isPractice ? "PRACTICE" : "TEST IN PROGRESS"}</span>
        <span>Trial {currentIndex + 1} of {trials.length}</span>
      </div>

      <motion.div
        key={currentIndex}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        className="bg-white rounded-3xl shadow-xl border border-slate-200 overflow-hidden relative min-h-[400px] flex flex-col"
      >
        <div className="p-12 pb-6 flex flex-col items-center flex-grow justify-center relative">
          <h2 className="text-7xl font-black text-slate-800 tracking-tight text-center">{trial.word.text}</h2>
        </div>

        <div className="bg-slate-50 p-8 flex flex-col items-center border-t border-slate-100 relative z-10">
          <button
            onClick={handleListen}
            disabled={!canListen}
            className={`flex items-center gap-3 px-8 py-4 rounded-2xl text-xl font-bold transition-all ${
              canListen 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-1' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isPlaying ? <Volume2 className="animate-pulse" size={28} /> : <Play size={28} />}
            {listenCount === 0 ? "Listen" : `Listen Again (${3 - listenCount} left)`}
          </button>
          
          {/* Debug text to show teachers/researchers exactly which voice was selected for this trial */}
          {activeVoiceName && (
            <p className="text-xs text-slate-400 font-mono mt-3 text-center">
              Voice: {activeVoiceName}
            </p>
          )}
          
          <div className={`mt-6 w-full transition-all duration-300 ${canAnswer ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
            <p className="text-center font-medium text-slate-600 mb-4">Does the speaker use the correct vowel sound in this word?</p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => handleAnswer("Yes")}
                className="flex-1 max-w-[160px] py-4 bg-green-100 hover:bg-green-200 text-green-800 rounded-xl font-bold text-xl transition-colors border-2 border-green-200 hover:border-green-300"
              >
                Yes
              </button>
              <button
                onClick={() => handleAnswer("No")}
                className="flex-1 max-w-[160px] py-4 bg-red-100 hover:bg-red-200 text-red-800 rounded-xl font-bold text-xl transition-colors border-2 border-red-200 hover:border-red-300"
              >
                No
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {feedback.show && feedback.result && (
            <motion.div
              initial={{ opacity: 0, y: "10%" }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-white/95 backdrop-blur-sm z-20 flex flex-col items-center justify-center p-8 text-center"
            >
              <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 ${feedback.isCorrect ? 'bg-green-100' : 'bg-red-100'}`}>
                {feedback.isCorrect 
                  ? <span className="text-5xl">👍</span>
                  : <span className="text-5xl">👎</span>
                }
              </div>
              <h3 className={`text-4xl font-black mb-4 ${feedback.isCorrect ? 'text-green-600' : 'text-red-500'}`}>
                {feedback.isCorrect ? "Correct!" : "Oops!"}
              </h3>
              <p className="text-xl text-slate-600 leading-relaxed mb-8 max-w-lg">
                The text was <strong className="text-slate-900">{trial.word.text}</strong>.<br/>
                The audio played <strong className="text-slate-900">{feedback.result.presentedAudio}</strong>.<br/>
                This was a <strong className="text-slate-900">{trial.isMatch ? 'match' : 'mismatch'}</strong>.
              </p>
              <button
                onClick={() => handleNext(results)}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-8 py-4 rounded-xl font-bold text-xl transition-all shadow-lg hover:-translate-y-1"
              >
                Next Word <ArrowRight />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
