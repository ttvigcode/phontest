import React, { useState } from 'react';
import { Download, FileText, CheckCircle2, User, Play, GraduationCap, Volume2, ArrowRight, Lock, X, Trash2, Eye, Maximize } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TrialSequence } from './components/TrialSequence';
import { IdentificationSequence } from './components/IdentificationSequence';
import { PRACTICE_TRIALS, MAIN_TRIALS_PJT, MAIN_TRIALS_IDENTIFICATION } from './constants';
import { TrialConfig, TrialResult, SessionData, WordItem } from './types';
import { saveSessionToGroup, generateStudentCSV, generateGroupCSV, downloadCSV } from './lib/csv';

type AppState = 'SETUP' | 'INSTRUCTIONS' | 'PRACTICE' | 'MAIN_TEST_INTRO' | 'MAIN_TEST' | 'RESULTS';

const generateSequence = (list: WordItem[]): TrialConfig[] => {
  return list.map(word => ({
    word,
    isMatch: word.isMatch
  }));
};

export default function App() {
  const [appState, setAppState] = useState<AppState>('SETUP');
  const [studentId, setStudentId] = useState('');
  const [taskMode, setTaskMode] = useState<'perception' | 'identification'>('perception');
  const [practiceTrials, setPracticeTrials] = useState<TrialConfig[]>([]);
  const [mainTrials, setMainTrials] = useState<TrialConfig[]>([]);
  const [session, setSession] = useState<SessionData | null>(null);
  const [listAssigned, setListAssigned] = useState<'A' | 'B'>('A');
  
  const [showTeacherAccess, setShowTeacherAccess] = useState(false);
  const [teacherTab, setTeacherTab] = useState<'sessions' | 'carrier' | 'perception' | 'visual'>('sessions');
  const [teacherListSelection, setTeacherListSelection] = useState<'A' | 'B'>('A');
  const [fullscreenView, setFullscreenView] = useState<'PJT_A' | 'PJT_B' | 'IDENTIFICATION' | null>(null);
  const [allSessions, setAllSessions] = useState<SessionData[]>([]);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);

  const openTeacherPanel = () => {
    const saved = JSON.parse(localStorage.getItem("phonological_group_results") || "[]");
    setAllSessions(saved);
    setConfirmDelete(null);
    setShowTeacherAccess(true);
  };

  const handlePrint = () => {
    try {
      if (window.self !== window.top) {
        alert("Printing is restricted inside the preview. Please click the 'Open in new tab' arrow icon at the top right of the Preview, then print from there.");
      } else {
        window.print();
      }
    } catch (e) {
      window.print();
    }
  };

  const deleteSession = (dateToDel: string) => {
    const existing = JSON.parse(localStorage.getItem("phonological_group_results") || "[]");
    const filtered = existing.filter((s: SessionData) => s.date !== dateToDel);
    localStorage.setItem("phonological_group_results", JSON.stringify(filtered));
    setAllSessions(filtered);
    setConfirmDelete(null);
  };

  const startSession = () => {
    if (!studentId.trim()) return;
    
    if (taskMode === 'perception') {
      const assigned = Math.random() < 0.5 ? 'B' : 'A';
      setListAssigned(assigned);
      
      const trialsToUse = assigned === 'B' 
        ? MAIN_TRIALS_PJT.map(item => ({ ...item, isMatch: !item.isMatch }))
        : MAIN_TRIALS_PJT;
        
      setPracticeTrials(generateSequence(PRACTICE_TRIALS));
      setMainTrials(generateSequence(trialsToUse));
    } else {
      setListAssigned('A'); // defaults
      setPracticeTrials(generateSequence(PRACTICE_TRIALS));
      setMainTrials(generateSequence(MAIN_TRIALS_IDENTIFICATION));
    }
    
    setAppState('INSTRUCTIONS');
  };

  const finishPractice = () => {
    setAppState('MAIN_TEST_INTRO');
  };

  const finishMainTest = (results: TrialResult[]) => {
    const targetResults = results.filter((r) => r.wordItem.type === 'target');
    const targetScore = targetResults.filter((r) => r.isCorrect).length;
    
    const newSession: SessionData = {
      studentId,
      mode: taskMode,
      date: new Date().toISOString(),
      results,
      targetScore,
      targetTotal: targetResults.length,
      totalTested: results.length,
      listAssigned: taskMode === 'perception' ? listAssigned : undefined
    };
    
    saveSessionToGroup(newSession);
    setSession(newSession);
    setAppState('RESULTS');
  };

  return (
    <>
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans selection:bg-blue-200 flex flex-col print:hidden">
      <header className="bg-white border-b border-slate-200 py-4 px-6 md:px-12 flex items-center justify-between shadow-sm relative z-20 print:hidden">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg text-white">
            <Volume2 size={24} />
          </div>
          <h1 className="text-xl font-bold text-slate-800 tracking-tight">Phonological Judgment Task</h1>
        </div>
        
        <div className="flex items-center gap-4">
          {(appState === 'PRACTICE' || appState === 'MAIN_TEST') && (
            <div className="flex items-center gap-2 text-sm font-semibold bg-slate-100 text-slate-600 px-3 py-1.5 rounded-md">
              <User size={16} /> {studentId}
            </div>
          )}
          <button 
            onClick={openTeacherPanel}
            className="flex items-center gap-2 text-sm font-semibold text-slate-500 hover:text-slate-800 transition-colors px-3 py-1.5 border border-slate-200 rounded-md hover:bg-slate-50"
          >
            <Lock size={16} /> Teacher Access
          </button>
        </div>
      </header>

      {showTeacherAccess && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm flex items-center justify-center z-50 p-4 print:hidden">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-4xl w-full relative flex flex-col max-h-[90vh]">
            <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white">
              <h3 className="text-xl font-bold flex items-center gap-2"><FileText className="text-blue-600" /> Researcher Panel</h3>
              <button onClick={() => setShowTeacherAccess(false)} className="p-2 text-slate-400 hover:bg-slate-100 rounded-full transition-colors">
                <X size={20} />
              </button>
            </div>
            
            <div className="bg-slate-50 border-b border-slate-200 px-6 flex gap-4">
              <button 
                onClick={() => setTeacherTab('sessions')}
                className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${teacherTab === 'sessions' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                Completed Sessions
              </button>
              <button 
                onClick={() => setTeacherTab('carrier')}
                className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${teacherTab === 'carrier' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                Word Pairs
              </button>
              <button 
                onClick={() => setTeacherTab('perception')}
                className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${teacherTab === 'perception' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                Perception Trials
              </button>
              <button 
                onClick={() => setTeacherTab('visual')}
                className={`py-3 px-4 font-semibold text-sm border-b-2 transition-colors ${teacherTab === 'visual' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}
              >
                Identification Trials
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 bg-slate-50">
              {teacherTab === 'sessions' ? (
                <>
                  <p className="text-sm text-slate-500 mb-4">All student sessions recorded on this device.</p>
                  
                  <button
                    onClick={() => downloadCSV(generateGroupCSV(), `phonological_cumulative_group_${new Date().toISOString().split('T')[0]}.csv`)}
                    className="w-full flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-3 px-4 rounded-xl transition-colors mb-4 shrink-0 shadow-md"
                  >
                    <Download size={18} /> Download Entire Group CSV
                  </button>

                  <div className="min-h-[200px] border border-slate-200 rounded-xl divide-y divide-slate-100 bg-slate-50">
                    {allSessions.length === 0 ? (
                      <div className="p-8 text-center text-slate-400 text-sm flex flex-col items-center bg-white rounded-xl">
                        <FileText size={32} className="mb-2 opacity-20" />
                        No completed sessions yet
                      </div>
                    ) : (
                      [...allSessions].reverse().map((s, idx) => (
                        <div key={idx} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 transition-colors bg-white first:rounded-t-xl last:rounded-b-xl">
                          <div>
                            <p className="font-bold text-slate-800 flex items-center gap-2">
                              <User size={14} className="text-slate-400" /> {s.studentId}
                            </p>
                            <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${s.mode === 'identification' ? 'bg-purple-100 text-purple-700' : 'bg-blue-100 text-blue-700'}`}>
                                {s.mode === 'identification' ? 'Identification' : 'Audio'}
                              </span>
                              {s.listAssigned && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-slate-200 text-slate-700">
                                  List {s.listAssigned}
                                </span>
                              )}
                              {new Date(s.date).toLocaleDateString()} at {new Date(s.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </p>
                          </div>
                          
                          <div className="flex items-center gap-2">
                            {confirmDelete === s.date ? (
                              <div className="flex items-center gap-2">
                                <span className="text-xs text-red-500 font-bold">Delete?</span>
                                <button onClick={() => deleteSession(s.date)} className="px-3 py-1 bg-red-600 text-white text-xs font-bold rounded-md shadow-sm hover:bg-red-700 transition">Yes</button>
                                <button onClick={() => setConfirmDelete(null)} className="px-3 py-1 bg-slate-200 text-slate-700 text-xs font-bold rounded-md shadow-sm hover:bg-slate-300 transition">Cancel</button>
                              </div>
                            ) : (
                              <>
                                <button
                                  onClick={() => downloadCSV(generateStudentCSV(s), `phonological_${s.studentId}_${s.date.split('T')[0]}.csv`)}
                                  className="p-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors flex items-center gap-2 text-sm font-semibold"
                                  title="Download session CSV"
                                >
                                  <Download size={16} /> <span className="hidden sm:inline">CSV</span>
                                </button>
                                <button
                                  onClick={() => setConfirmDelete(s.date)}
                                  className="p-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                                  title="Delete session"
                                >
                                  <Trash2 size={16} />
                                </button>
                              </>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </>
              ) : teacherTab === 'carrier' ? (
                <div className="space-y-8">
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                       <Volume2 size={20} className="text-blue-600"/> Word Pairs
                    </h4>
                    <p className="text-sm text-slate-500 mb-4">The core set of word pairs used for testing.</p>
                    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
                      <table className="w-full text-sm text-center">
                        <thead className="bg-slate-50 text-slate-700 uppercase text-[11px] font-bold border-b border-slate-200">
                          <tr>
                            <th className="px-4 py-3 bg-blue-50/50 text-blue-800">/i/ vs /ɪ/</th>
                            <th className="px-4 py-3 bg-purple-50/50 text-purple-800">/æ/ vs /ɛ/</th>
                            <th className="px-4 py-3 text-slate-500">/ʊ/ vs /u/</th>
                            <th className="px-4 py-3 text-slate-500">/ʊ/ vs /ʌ/</th>
                            <th className="px-4 py-3 text-slate-500">/u/ vs /ʌ/</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Beat / Bit</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Bat / Bet</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Look / Luke</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Rook / Ruck</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Boot / But</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Seat / Sit</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Sat / Set</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Pull / Pool</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Book / Buck</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Shoot / Shut</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Peek / Pick</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Pack / Peck</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Full / Fool</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Took / Tuck</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Root / Rut</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Bead / Bid</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Bad / Bed</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Hood / Who'd</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Stood / Stud</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Hoot / Hut</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Deed / Did</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Dad / Dead</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Foot / Food</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Put / Putt</td>
                            <td className="px-4 py-3 font-medium text-slate-600">Mood / Mud</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Teen / Tin</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Tan / Ten</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Heat / Hit</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Pat / Pet</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Feet / Fit</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Mat / Met</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Sheep / Ship</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Sad / Said</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Leap / Lip</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Had / Head</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Read / Rid</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Bag / Beg</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Leave / Live</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Land / Lend</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Bean / Bin</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Pan / Pen</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Seen / Sin</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Man / Men</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                          <tr className="hover:bg-slate-50">
                            <td className="px-4 py-3 font-medium text-blue-700">Green / Grin</td>
                            <td className="px-4 py-3 font-medium text-purple-700">Ham / Hem</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                            <td className="px-4 py-3 font-medium text-slate-300">-</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : teacherTab === 'perception' ? (
                <div className="space-y-8">
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                      <Volume2 size={20} className="text-blue-600"/> Perception Mode Trials (Auditory)
                    </h4>
                    
                    <div className="mb-6">
                      <h5 className="font-semibold text-slate-700 mb-2 text-sm">Practice Trials ({PRACTICE_TRIALS.length})</h5>
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto shadow-sm">
                        <table className="w-full text-sm text-left pb-4">
                          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3">Text</th>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">Match?</th>
                              <th className="px-4 py-3">Correct Audio</th>
                              <th className="px-4 py-3">Incorrect Audio</th>
                              <th className="px-4 py-3">Expected Answer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {PRACTICE_TRIALS.map((t, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-4 py-2 font-medium text-slate-800">{t.text} <span className="text-slate-400 font-normal text-xs ml-1">({t.vowel})</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.type}</td>
                                <td className="px-4 py-2"><span className={`px-2 py-0.5 rounded text-xs font-bold ${t.isMatch ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{t.isMatch ? 'Match' : 'Mismatch'}</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.correctAudio}</td>
                                <td className="px-4 py-2 text-slate-600">{t.incorrectAudio}</td>
                                <td className="px-4 py-2 font-semibold text-slate-800">{t.isMatch ? 'Yes' : 'No'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h5 className="font-semibold text-slate-700 text-sm">Main Trials ({MAIN_TRIALS_PJT.length})</h5>
                        <div className="flex items-center gap-2">
                          <div className="flex text-sm border border-slate-200 rounded-lg overflow-hidden shrink-0">
                            <button
                              onClick={() => setTeacherListSelection('A')}
                              className={`px-3 py-1 font-semibold ${teacherListSelection === 'A' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                            >
                              List A
                            </button>
                            <button
                              onClick={() => setTeacherListSelection('B')}
                              className={`px-3 py-1 font-semibold ${teacherListSelection === 'B' ? 'bg-blue-600 text-white' : 'bg-white text-slate-600 hover:bg-slate-50'}`}
                            >
                              List B (Flipped)
                            </button>
                          </div>
                          <button 
                            onClick={() => setFullscreenView(teacherListSelection === 'A' ? 'PJT_A' : 'PJT_B')}
                            className="p-1 px-3 flex items-center gap-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold border border-slate-200"
                          >
                            <Maximize size={14} /> Fullscreen
                          </button>
                        </div>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto shadow-sm">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3">Text</th>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">Match?</th>
                              <th className="px-4 py-3">Correct Audio</th>
                              <th className="px-4 py-3">Incorrect Audio</th>
                              <th className="px-4 py-3">Expected Answer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {(teacherListSelection === 'A' ? MAIN_TRIALS_PJT : MAIN_TRIALS_PJT.map(t => ({...t, isMatch: !t.isMatch}))).map((t, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-4 py-2 font-medium text-slate-800">{t.text} <span className="text-slate-400 font-normal text-xs ml-1">({t.vowel})</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.type}</td>
                                <td className="px-4 py-2"><span className={`px-2 py-0.5 rounded text-xs font-bold ${t.isMatch ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{t.isMatch ? 'Match' : 'Mismatch'}</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.correctAudio}</td>
                                <td className="px-4 py-2 text-slate-600">{t.incorrectAudio}</td>
                                <td className="px-4 py-2 font-semibold text-slate-800">{t.isMatch ? 'Yes' : 'No'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-8">
                  <div>
                    <h4 className="font-bold text-slate-800 text-lg mb-4 flex items-center gap-2">
                      <Eye size={20} className="text-purple-600"/> Identification Mode Trials
                    </h4>
                    
                    <div className="mb-6">
                      <h5 className="font-semibold text-slate-700 mb-2 text-sm">Practice Trials ({PRACTICE_TRIALS.length})</h5>
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto shadow-sm">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3">Audio Played</th>
                              <th className="px-4 py-3">Word A</th>
                              <th className="px-4 py-3">Word B</th>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">Expected Answer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {PRACTICE_TRIALS.map((t, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-4 py-2 font-medium text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio} <span className="text-slate-400 font-normal text-xs ml-1">({t.vowel})</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.correctAudio}</td>
                                <td className="px-4 py-2 text-slate-600">{t.incorrectAudio}</td>
                                <td className="px-4 py-2"><span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700">{t.type}</span></td>
                                <td className="px-4 py-2 font-semibold text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <h5 className="font-semibold text-slate-700 text-sm">Main Trials ({MAIN_TRIALS_IDENTIFICATION.length})</h5>
                        <button 
                          onClick={() => setFullscreenView('IDENTIFICATION')}
                          className="p-1 px-3 flex items-center gap-1.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs font-bold border border-slate-200"
                        >
                          <Maximize size={14} /> Fullscreen
                        </button>
                      </div>
                      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden overflow-x-auto shadow-sm">
                        <table className="w-full text-sm text-left">
                          <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] font-bold border-b border-slate-200">
                            <tr>
                              <th className="px-4 py-3">Audio Played</th>
                              <th className="px-4 py-3">Word A</th>
                              <th className="px-4 py-3">Word B</th>
                              <th className="px-4 py-3">Type</th>
                              <th className="px-4 py-3">Expected Answer</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {MAIN_TRIALS_IDENTIFICATION.map((t, idx) => (
                              <tr key={idx} className="hover:bg-slate-50">
                                <td className="px-4 py-2 font-medium text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio} <span className="text-slate-400 font-normal text-xs ml-1">({t.vowel})</span></td>
                                <td className="px-4 py-2 text-slate-600">{t.correctAudio}</td>
                                <td className="px-4 py-2 text-slate-600">{t.incorrectAudio}</td>
                                <td className="px-4 py-2"><span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700">{t.type}</span></td>
                                <td className="px-4 py-2 font-semibold text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <main className="w-full max-w-5xl mx-auto flex-grow flex items-center justify-center p-6 print:p-0">
        <AnimatePresence mode="wait">
          {appState === 'SETUP' && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white p-10 md:p-14 rounded-[2rem] shadow-xl border border-slate-100 w-full max-w-lg text-center"
            >
              <div className="w-20 h-20 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <GraduationCap size={40} />
              </div>
              <h2 className="text-3xl font-black mb-3">Welcome to the Task</h2>
              <p className="text-slate-500 mb-8">Please enter the student's identifier to begin.</p>
              
              <div className="text-left mb-6">
                <label className="block text-sm font-bold text-slate-700 mb-2" htmlFor="studentId">Student ID or Name</label>
                <input
                  id="studentId"
                  type="text"
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  placeholder="e.g. Student-001"
                  className="w-full text-lg px-4 py-4 rounded-xl border-2 border-slate-200 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/20 outline-none transition-all"
                  onKeyDown={(e) => { if (e.key === 'Enter') startSession(); }}
                />
              </div>

              <div className="text-left mb-8">
                <label className="block text-sm font-bold text-slate-700 mb-3">Assessment Mode</label>
                <div className="grid grid-cols-2 gap-3">
                  <button 
                    onClick={() => setTaskMode('perception')}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${taskMode === 'perception' ? 'border-blue-600 bg-blue-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                  >
                    <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                      <Volume2 size={18} className={taskMode === 'perception' ? 'text-blue-600' : 'text-slate-400'} />
                      Auditory
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">Listen to audio and verify pronunciation.</p>
                  </button>
                  <button 
                    onClick={() => setTaskMode('identification')}
                    className={`p-4 rounded-xl border-2 text-left transition-all ${taskMode === 'identification' ? 'border-purple-600 bg-purple-50' : 'border-slate-200 bg-white hover:border-slate-300'}`}
                  >
                    <div className="flex items-center gap-2 font-bold text-slate-800 mb-1">
                      <Eye size={18} className={taskMode === 'identification' ? 'text-purple-600' : 'text-slate-400'} />
                      Identification
                    </div>
                    <p className="text-xs text-slate-500 leading-snug">Hear a word, and select which word was spoken.</p>
                  </button>
                </div>
              </div>
              
              <button
                onClick={startSession}
                disabled={!studentId.trim()}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold text-lg py-4 rounded-xl shadow-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Play size={20} fill="currentColor" /> Start Session
              </button>
            </motion.div>
          )}

          {appState === 'INSTRUCTIONS' && (
            <motion.div
              key="instructions"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="bg-white p-10 rounded-[2rem] shadow-xl border border-slate-100 w-full max-w-2xl"
            >
              <h2 className="text-3xl font-black mb-6">How to Play</h2>
              {taskMode === 'perception' ? (
                <ul className="space-y-6 mb-10 text-lg text-slate-700">
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">1</span>
                    <span>Read the word shown on the screen.</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">2</span>
                    <span>Click the <strong>Listen</strong> button to hear a voice say the word. You can listen up to 3 times.</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-700 font-bold flex items-center justify-center">3</span>
                    <span>Decide if the vowel sound matched the text perfectly. Click <strong>Yes</strong> if it was correct, or <strong>No</strong> if it was wrong.</span>
                  </li>
                </ul>
              ) : (
                <ul className="space-y-6 mb-10 text-lg text-slate-700">
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center">1</span>
                    <span>Click <strong>Listen</strong> to hear exactly ONE word spoken.</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center">2</span>
                    <span>Two words will be shown on the screen.</span>
                  </li>
                  <li className="flex items-start gap-4">
                    <span className="flex-shrink-0 w-8 h-8 rounded-full bg-purple-100 text-purple-700 font-bold flex items-center justify-center">3</span>
                    <span>Click on the word that you think matches what was spoken.</span>
                  </li>
                </ul>
              )}
              <button
                onClick={() => setAppState('PRACTICE')}
                className={`w-full flex items-center justify-center gap-2 ${taskMode === 'perception' ? 'bg-slate-900 hover:bg-slate-800' : 'bg-purple-600 hover:bg-purple-700'} text-white font-bold text-xl py-5 rounded-2xl shadow-lg hover:-translate-y-1 transition-all`}
              >
                Begin Practice Trials <ArrowRight />
              </button>
            </motion.div>
          )}

          {appState === 'PRACTICE' && (
            taskMode === 'perception' ? (
              <TrialSequence
                trials={practiceTrials}
                isPractice={true}
                onSequenceComplete={finishPractice}
              />
            ) : (
              <IdentificationSequence
                trials={practiceTrials}
                isPractice={true}
                onSequenceComplete={finishPractice}
              />
            )
          )}

          {appState === 'MAIN_TEST_INTRO' && (
            <motion.div
              key="maintestintro"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="bg-white p-12 rounded-[2rem] shadow-xl border border-slate-100 w-full max-w-xl text-center"
            >
              <div className="w-20 h-20 bg-green-50 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={40} />
              </div>
              <h2 className="text-3xl font-black mb-4">Practice Complete!</h2>
              <p className="text-xl text-slate-600 mb-10">
                Great job. Now let's do the real test. <br/><br/>
                <strong>Note:</strong> You will no longer receive feedback on your answers.
              </p>
              <button
                onClick={() => setAppState('MAIN_TEST')}
                className={`w-full flex items-center justify-center gap-2 ${taskMode === 'perception' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-purple-600 hover:bg-purple-700'} text-white font-bold text-xl py-5 rounded-2xl shadow-lg hover:-translate-y-1 transition-all`}
              >
                Start Main Test <ArrowRight />
              </button>
            </motion.div>
          )}

          {appState === 'MAIN_TEST' && (
            taskMode === 'perception' ? (
              <TrialSequence
                trials={mainTrials}
                isPractice={false}
                onSequenceComplete={finishMainTest}
              />
            ) : (
              <IdentificationSequence
                trials={mainTrials}
                isPractice={false}
                onSequenceComplete={finishMainTest}
              />
            )
          )}

          {appState === 'RESULTS' && session && (
            <motion.div
              key="results"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white p-10 md:p-14 rounded-[2rem] shadow-xl border border-slate-100 w-full max-w-2xl text-center"
            >
              <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
                <CheckCircle2 size={48} />
              </div>
              <h2 className="text-4xl font-black mb-4 tracking-tight">Test Complete!</h2>
              <p className="text-xl text-slate-600 mb-10">Great job, {studentId}. Please let your teacher know you are finished.</p>

              <div className="pt-8 text-left">
                <button
                    onClick={() => {
                      setStudentId('');
                      setSession(null);
                      setAppState('SETUP');
                    }}
                    className="w-full mt-4 flex items-center justify-center gap-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-bold py-4 px-4 rounded-xl transition-colors"
                  >
                    Start New Session
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>

    {fullscreenView && (
      <div className="fixed inset-0 bg-white z-[100] overflow-y-auto p-4 md:p-8 print:static print:z-auto print:overflow-visible print:p-0 print:block">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-black text-slate-800">
              {fullscreenView === 'PJT_A' ? 'Main Trials (List A)' : 
               fullscreenView === 'PJT_B' ? 'Main Trials (List B Flipped)' : 
               'Identification Mode Trials'}
            </h2>
                <div className="flex gap-2 print:hidden">
                  <button 
                    onClick={handlePrint} 
                    className="bg-blue-100 hover:bg-blue-200 text-blue-700 px-4 py-2 rounded-lg font-bold flex items-center transition-colors"
                  >
                    Print
                  </button>
                  <button 
                    onClick={() => setFullscreenView(null)} 
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 p-3 rounded-full flex items-center justify-center transition-colors"
                  >
                    <X size={24} />
                  </button>
                </div>
              </div>

              <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm print:shadow-none print:border-none print:overflow-visible">
                <table className="w-full text-left print:text-sm">
                  <thead className="bg-slate-50 text-slate-500 uppercase text-xs font-bold border-b border-slate-200">
                    {fullscreenView === 'IDENTIFICATION' ? (
                      <tr>
                        <th className="px-6 py-4">#</th>
                        <th className="px-6 py-4">Audio Played</th>
                        <th className="px-6 py-4">Word A</th>
                        <th className="px-6 py-4">Word B</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Expected Answer</th>
                      </tr>
                    ) : (
                      <tr>
                        <th className="px-6 py-4">#</th>
                        <th className="px-6 py-4">Text</th>
                        <th className="px-6 py-4">Type</th>
                        <th className="px-6 py-4">Match?</th>
                        <th className="px-6 py-4">Correct Audio</th>
                        <th className="px-6 py-4">Incorrect Audio</th>
                        <th className="px-6 py-4">Expected Answer</th>
                      </tr>
                    )}
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-[15px]">
                    {fullscreenView === 'IDENTIFICATION' ? (
                      MAIN_TRIALS_IDENTIFICATION.map((t, idx) => (
                        <tr key={idx} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} print:break-inside-avoid`}>
                          <td className="px-6 py-3 font-mono text-sm text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-3 font-medium text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio} <span className="text-slate-400 font-normal text-sm ml-1">({t.vowel})</span></td>
                          <td className="px-6 py-3 text-slate-600">{t.correctAudio}</td>
                          <td className="px-6 py-3 text-slate-600">{t.incorrectAudio}</td>
                          <td className="px-6 py-3"><span className="px-2 py-0.5 rounded text-xs font-bold bg-slate-100 text-slate-700">{t.type}</span></td>
                          <td className="px-6 py-3 font-semibold text-slate-800">{t.isMatch ? t.correctAudio : t.incorrectAudio}</td>
                        </tr>
                      ))
                    ) : (
                      (fullscreenView === 'PJT_A' ? MAIN_TRIALS_PJT : MAIN_TRIALS_PJT.map(t => ({...t, isMatch: !t.isMatch}))).map((t, idx) => (
                        <tr key={idx} className={`${idx % 2 === 0 ? 'bg-white' : 'bg-slate-50'} print:break-inside-avoid`}>
                          <td className="px-6 py-3 font-mono text-sm text-slate-400">{idx + 1}</td>
                          <td className="px-6 py-3 font-medium text-slate-800">{t.text} <span className="text-slate-400 font-normal text-sm ml-1">({t.vowel})</span></td>
                          <td className="px-6 py-3 text-slate-600">{t.type}</td>
                          <td className="px-6 py-3"><span className={`px-2 py-0.5 rounded text-xs font-bold ${t.isMatch ? 'bg-green-100 text-green-700' : 'bg-amber-100 text-amber-700'}`}>{t.isMatch ? 'Match' : 'Mismatch'}</span></td>
                          <td className="px-6 py-3 text-slate-600">{t.correctAudio}</td>
                          <td className="px-6 py-3 text-slate-600">{t.incorrectAudio}</td>
                          <td className="px-6 py-3 font-semibold text-slate-800">{t.isMatch ? 'Yes' : 'No'}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
    </>
  );
}
