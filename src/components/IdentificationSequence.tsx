import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ArrowRight, Eye, CheckCircle2, X, Play, Volume2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TrialConfig, TrialResult } from '../types';

export function IdentificationSequence({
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

  useEffect(() => {
    setTrialStartTime(Date.now());
    setAudioFinishTime(null);
  }, [currentIndex]);

  const placements = useMemo(() => ({
    i_on_left: true,
    ae_on_left: true,
    ei_on_left: true
  }), []);

  const trial = trials[currentIndex];

  const handleListen = () => {
    if (listenCount >= 3 || isPlaying || feedback.show) return;
    
    // 50% chance to play correctAudio vs incorrectAudio? No, we use trial.isMatch!
    const audioText = trial.isMatch ? trial.word.correctAudio : trial.word.incorrectAudio;

    setIsPlaying(true);
    setListenCount((c) => c + 1);

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(audioText);
    
    const availableVoices = window.speechSynthesis.getVoices();
    let usVoices = availableVoices.filter(v => v.lang.replace('_', '-').toLowerCase().includes('en-us'));
    
    if (usVoices.length === 0) {
      usVoices = availableVoices.filter(v => v.lang.toLowerCase().startsWith('en'));
    }

    let sum = 0;
    for (let i = 0; i < audioText.length; i++) {
        sum += audioText.charCodeAt(i);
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
      const pitches = [0.8, 1.0, 1.2];
      trialPitch = pitches[seed % pitches.length];
      const rates = [0.85, 1.0];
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
  };

  const handleAnswer = (selectedWord: string) => {
    if (feedback.show) return;

    const now = Date.now();
    const timeSpentMs = now - trialStartTime;
    const reactionTimeMs = audioFinishTime ? now - audioFinishTime : 0;

    const correctWord = trial.isMatch ? trial.word.correctAudio : trial.word.incorrectAudio;
    const isCorrect = selectedWord === correctWord;

    const newResult: TrialResult = {
      wordItem: trial.word,
      isMatch: trial.isMatch,
      presentedAudio: correctWord, // what they heard
      studentAnswer: selectedWord, // what they clicked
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

  const handleNext = (currentResults = results) => {
    if (currentIndex < trials.length - 1) {
      setCurrentIndex(c => c + 1);
      setListenCount(0);
      setFeedback({ show: false, isCorrect: false, result: null });
    } else {
      onSequenceComplete(currentResults);
    }
  };

  if (!trial) return null;

  const progress = ((currentIndex + 1) / trials.length) * 100;

  // Determine placement based on critical sound
  const v = trial.word.vowel;
  let textIsLeft = true;
  if (v && v.includes('/i/')) textIsLeft = placements.i_on_left;
  else if (v && v.includes('/ɪ/')) textIsLeft = !placements.i_on_left;
  else if (v && v.includes('/æ/')) textIsLeft = placements.ae_on_left;
  else if (v && v.includes('/ɛ/')) textIsLeft = !placements.ae_on_left;
  else if (v && v.includes('/u/')) textIsLeft = placements.ei_on_left;
  else if (v && v.includes('/ʌ/')) textIsLeft = !placements.ei_on_left;

  const leftWord = textIsLeft ? trial.word.correctAudio : trial.word.incorrectAudio;
  const rightWord = !textIsLeft ? trial.word.correctAudio : trial.word.incorrectAudio;

  const canListen = listenCount < 3 && !isPlaying;
  const canAnswer = listenCount > 0 && !isPlaying && !feedback.show;

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="bg-white rounded-2xl shadow-xl overflow-hidden min-h-[600px] flex flex-col relative border border-slate-100">
        
        {/* Header */}
        <div className="bg-slate-50 border-b border-slate-100 p-6 flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            <div className={`p-2 rounded-lg ${isPractice ? 'bg-orange-100 text-orange-600' : 'bg-purple-100 text-purple-700'}`}>
              <Eye size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-800">
                {isPractice ? 'Practice Round' : 'Assessment'}
              </h2>
              <p className="text-sm font-medium text-slate-500">
                Word {currentIndex + 1} of {trials.length}
              </p>
            </div>
          </div>
          <div className="w-1/3 bg-slate-200 h-3 rounded-full overflow-hidden">
            <motion.div 
              className={`h-full ${isPractice ? 'bg-orange-500' : 'bg-purple-600'}`}
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>

        {/* Main Content */}
        <div className="p-12 pb-6 flex flex-col items-center flex-grow justify-center relative">
          <p className="text-sm uppercase tracking-widest text-slate-400 font-bold mb-8">Click to listen to the word</p>
          
          <button
            onClick={handleListen}
            disabled={!canListen}
            className={`flex items-center justify-center min-w-[240px] gap-3 px-8 py-6 rounded-2xl text-2xl font-bold transition-all mb-10 ${
              canListen 
                ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl hover:-translate-y-1' 
                : 'bg-slate-200 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isPlaying ? <Volume2 className="animate-pulse" size={32} /> : <Play size={32} />}
            {listenCount === 0 ? "Listen" : `Listen Again (${3 - listenCount} left)`}
          </button>
          
          {activeVoiceName && (
            <p className="text-xs text-slate-400 font-mono -mt-6 mb-12 text-center">
              Voice: {activeVoiceName}
            </p>
          )}

          <div className={`w-full transition-all duration-300 flex flex-col items-center ${canAnswer ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}`}>
            <p className="text-center font-medium text-slate-600 mb-6 text-xl">Which word did you hear?</p>
            <div className="flex w-full max-w-2xl gap-8 justify-center">
              <button
                onClick={() => handleAnswer(leftWord)}
                className="flex-1 border-2 border-slate-300 text-slate-800 hover:border-blue-500 hover:bg-blue-50 font-black py-8 px-6 rounded-3xl text-4xl md:text-5xl transition-all shadow-sm hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-blue-500/20"
              >
                {leftWord}
              </button>
              <button
                onClick={() => handleAnswer(rightWord)}
                className="flex-1 border-2 border-slate-300 text-slate-800 hover:border-purple-500 hover:bg-purple-50 font-black py-8 px-6 rounded-3xl text-4xl md:text-5xl transition-all shadow-sm hover:-translate-y-1 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-purple-500/20"
              >
                {rightWord}
              </button>
            </div>
          </div>
        </div>

        {/* Feedback Cover */}
        <AnimatePresence>
          {feedback.show && feedback.result && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 backdrop-blur-sm z-20 rounded-b-2xl p-8 text-center"
            >
              {feedback.isCorrect ? (
                <div className="flex flex-col items-center text-green-600 mb-6">
                  <CheckCircle2 size={72} className="mb-4" />
                  <span className="text-4xl font-black">Correct!</span>
                </div>
              ) : (
                <div className="flex flex-col items-center text-red-500 mb-6">
                  <X size={72} className="mb-4" />
                  <span className="text-4xl font-black">Oops!</span>
                </div>
              )}
              
              <p className="text-2xl text-slate-600 leading-relaxed mb-10 max-w-lg">
                You heard <strong className="text-slate-900">{feedback.result.presentedAudio}</strong>.<br/>
                You clicked <strong className="text-slate-900">{feedback.result.studentAnswer}</strong>.
              </p>

              <button
                onClick={() => handleNext()}
                className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-bold py-5 px-10 rounded-xl text-xl transition-all shadow-lg hover:-translate-y-1"
              >
                Next Word <ArrowRight size={24} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
