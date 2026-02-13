import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Screen, Memory, QuizQuestion, MontageItem, WishlistItem, MusicTrack, WishlistFilter } from './types';
import { MEMORIES, QUIZ_QUESTIONS, TIME_SLOTS } from './constants';
import { Typewriter } from './components/Typewriter';
import { HeartBackground } from './components/HeartBackground';
import { 
  Heart, Clock, Sparkles, Volume2,
  ArrowRight, Plus, Trash2, Camera, Play, CheckCircle2, 
  User, Pause, RotateCcw, FastForward, Rewind,
  MapPin, CloudLightning, HeartPulse, RefreshCw,
  Star, Image as ImageIcon, MessageCircle, Gift, BarChart3, Zap, ShieldCheck, Stars, Rocket, BrainCircuit, Lock, Key,
  Mic, MicOff, Send, Wand2, Battery, BatteryMedium, BatteryFull, Calendar, Infinity, Quote
} from 'lucide-react';

const MOODS = [
  { label: "Missing You 🌙", value: "sentimental and longing" },
  { label: "Feeling Cute ✨", value: "playful and flirty" },
  { label: "Need a Hug 🤗", value: "warm and comforting" },
  { label: "Gussa Mode 😤", value: "apologetic yet sweet" }
];

const COMPLIMENTS = [
  "Your smile is my favorite notification. ✨",
  "You're the 'Anushka.exe' that my heart always runs. 💜",
  "Even when you're angry, you're the cutest person in the world. 😤",
  "My favorite place is being wherever you are. 🏠",
  "You are the most beautiful logic I've ever encountered. 🧠✨",
  "Meeting you in Baliya was the best 'system update' of my life. 💒",
  "I love you more than Pikachu loves ketchup! ⚡️"
];

const STORY_FLOW: Screen[] = [
  Screen.Loading,
  Screen.NamePersonalization,
  Screen.HowWeMet,
  Screen.FirstImpression,
  Screen.CompatibilityCompiler,
  Screen.WhenSheProposed,
  Screen.FirstFight,
  Screen.AngerSimulator,
  Screen.HeartbeatSync,
  Screen.TimeEffort,
  Screen.MemoryMap,
  Screen.InteractiveQuiz,
  Screen.InsightReveal,
  Screen.AILoveLetter,
  Screen.AnniversaryLock,
  Screen.SecretVault,
  Screen.VoiceCapsule,
  Screen.ComplimentGenerator,
  Screen.SharedWishlist,
  Screen.MemoriesMontage,
  Screen.LoveReceipt,
  Screen.FutureSimulator,
  Screen.Anniversary,
  Screen.ForeverPromise
];

const App: React.FC = () => {
  const [currentScreen, setCurrentScreen] = useState<Screen>(Screen.Loading);
  const [userName, setUserName] = useState<string>('');
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizAnswers, setQuizAnswers] = useState<string[]>([]);
  const [showHearts, setShowHearts] = useState(false);
  const [compProgress, setCompProgress] = useState(0);
  const [compPhase, setCompPhase] = useState(0);
  const [wishlist, setWishlist] = useState<WishlistItem[]>([]);
  const [wishInput, setWishInput] = useState('');
  const [activePersona, setActivePersona] = useState<'Anushka' | 'Pikachu'>('Pikachu');
  const [montageItems, setMontageItems] = useState<MontageItem[]>([]);
  const [isMontagePlaying, setIsMontagePlaying] = useState(false);
  const [montageIndex, setMontageIndex] = useState(0);
  const [isPlaybackPaused, setIsPlaybackPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHeartCalm, setIsHeartCalm] = useState(false);
  const [angerStage, setAngerStage] = useState(0);
  const [selectedSecret, setSelectedSecret] = useState<number | null>(null);
  const [safeKey, setSafeKey] = useState('');
  const [keyError, setKeyError] = useState(false);
  const [randomCompliment, setRandomCompliment] = useState(COMPLIMENTS[0]);

  // AI Love Letter State
  const [generatingLetter, setGeneratingLetter] = useState(false);
  const [aiLetter, setAiLetter] = useState('');
  const [selectedMood, setSelectedMood] = useState(MOODS[0]);

  // Voice Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordedBlob, setRecordedBlob] = useState<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);

  const currentIndex = STORY_FLOW.indexOf(currentScreen);
  const progressPercent = ((currentIndex + 1) / STORY_FLOW.length) * 100;

  const nextScreen = useCallback(() => {
    if (currentIndex < STORY_FLOW.length - 1) {
      setCurrentScreen(STORY_FLOW[currentIndex + 1]);
    }
  }, [currentIndex]);

  const resetProgram = useCallback(() => {
    // Scroll to top first
    window.scrollTo({ top: 0, behavior: 'smooth' });
    
    // Reset all states
    setCurrentScreen(Screen.Loading);
    setQuizIndex(0);
    setQuizAnswers([]);
    setCompProgress(0);
    setCompPhase(0);
    setSafeKey('');
    setRecordedBlob(null);
    setAiLetter('');
    setAngerStage(0);
    setSelectedSecret(null);
    setShowHearts(false);
    handleConfetti();
  }, []);

  const generateLoveLetter = async () => {
    setGeneratingLetter(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Write a short, emotional, and deeply romantic midnight note from "Pikachu" to "Anushka". 
      She is currently feeling ${selectedMood.value}. Mention their meeting in Baliya and how special she is. 
      Keep it under 100 words. Be poetic but informal. Use a few heart emojis.`;
      
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      setAiLetter(response.text || "My words failed me because of how beautiful you are. But know that I love you infinitely. 💜");
    } catch (error) {
      console.error(error);
      setAiLetter("The universe is too busy admiring you to process my request. But my heart says: I love you. 💜");
    } finally {
      setGeneratingLetter(false);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      const chunks: Blob[] = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/ogg; codecs=opus' });
        setRecordedBlob(URL.createObjectURL(blob));
      };
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      console.error("Mic access denied", err);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const handleConfetti = () => {
    // @ts-ignore
    if (window.confetti) {
      // @ts-ignore
      window.confetti({
        particleCount: 150,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#C8A2C8', '#E6E6FA', '#9370DB']
      });
    }
  };

  const handleQuizAnswer = (answer: string) => {
    setQuizAnswers(prev => [...prev, answer]);
    if (quizIndex < QUIZ_QUESTIONS.length - 1) {
      setQuizIndex(i => i + 1);
    } else {
      nextScreen();
    }
  };

  const loveAnalysis = useMemo(() => {
    if (quizAnswers.length < 3) return { profile: "Loading...", detail: "Analyzing our synchronized beats..." };
    const lovesMost = quizAnswers[0];
    const getsAngry = quizAnswers[1];
    const isCuter = quizAnswers[2];
    let profile = "The Perfect Dynamic";
    let detail = `While ${getsAngry} brings the chaotic energy, ${lovesMost} keeps the connection grounded. Anushka, your status as the cuter half is officially verified by the Pikachu protocol.`;
    return { profile, detail };
  }, [quizAnswers]);

  const handleKeySubmit = () => {
    if (safeKey === '0604') {
      handleConfetti();
      nextScreen();
    } else {
      setKeyError(true);
      setTimeout(() => setKeyError(false), 500);
      setSafeKey('');
    }
  };

  const addWish = useCallback(() => {
    if (!wishInput.trim()) return;
    const newItem: WishlistItem = {
      id: Math.random().toString(),
      text: wishInput,
      addedBy: activePersona,
      completed: false
    };
    setWishlist(prev => [newItem, ...prev]);
    setWishInput('');
  }, [wishInput, activePersona]);

  const toggleWish = useCallback((id: string) => {
    setWishlist(prev => prev.map(w => w.id === id ? { ...w, completed: !w.completed } : w));
  }, []);

  const togglePlayback = useCallback(() => {
    setIsPlaybackPaused(prev => {
      const next = !prev;
      if (videoRef.current) {
        if (next) videoRef.current.pause();
        else videoRef.current.play();
      }
      return next;
    });
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;
    const newItems = Array.from(files).map((file: File, idx: number) => ({
      id: Math.random().toString(),
      url: URL.createObjectURL(file),
      type: (file.type.startsWith('video') ? 'video' : 'image') as 'video' | 'image',
      caption: '',
      order: montageItems.length + idx
    }));
    setMontageItems([...montageItems, ...newItems]);
  };

  useEffect(() => {
    if (currentScreen === Screen.CompatibilityCompiler) {
      const interval = setInterval(() => {
        setCompProgress(p => {
          if (p >= 100) {
            if (compPhase < 3) {
              setCompPhase(ph => ph + 1);
              return 0;
            }
            clearInterval(interval);
            return 100;
          }
          return p + 2;
        });
      }, 60);
      return () => clearInterval(interval);
    }
  }, [currentScreen, compPhase]);

  const renderScreen = () => {
    const glassCard = "bg-[#1A1230]/70 backdrop-blur-xl shadow-2xl rounded-[3rem] p-8 md:p-12 border border-[#C8A2C8]/30 transition-all duration-700 neon-lavender relative overflow-hidden flex flex-col items-center justify-center";
    const primaryBtn = "bg-[#9370DB] text-white py-5 px-10 rounded-full shadow-[0_0_30px_rgba(147,112,219,0.4)] hover:bg-[#C8A2C8] active:scale-95 transition-all flex items-center justify-center gap-4 font-bold text-lg w-full md:w-auto transform border border-[#C8A2C8]/20";

    switch (currentScreen) {
      case Screen.Loading:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] text-white p-6 cursor-pointer" onClick={nextScreen}>
            <div className="max-w-md w-full text-center space-y-12 animate-in fade-in zoom-in duration-1000">
              <div className="relative inline-block">
                <div className="absolute inset-0 bg-[#C8A2C8] blur-[80px] opacity-20"></div>
                <Heart size={80} fill="#C8A2C8" className="text-[#E6E6FA] animate-pulse relative z-10 mx-auto" />
              </div>
              <div className="space-y-6">
                <Typewriter text="Establishing secure link... 💜" speed={60} className="block text-xl italic text-[#C8A2C8]/70 font-dancing" />
                <h1 className="text-5xl md:text-7xl font-dancing font-bold text-[#E6E6FA] lavender-text-glow leading-tight">
                  Our Story: A Love Timeline 💜
                </h1>
              </div>
              <div className="mt-40 opacity-0 animate-in fade-in duration-1000 delay-[3000ms] flex flex-col items-center gap-6">
                 <div className="w-1 h-20 bg-gradient-to-b from-[#C8A2C8] to-transparent rounded-full animate-bounce"></div>
                 <p className="text-[10px] tracking-[0.8em] uppercase text-[#C8A2C8] font-black">Tap to Initiate</p>
              </div>
            </div>
          </div>
        );

      case Screen.NamePersonalization:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-6 relative">
            <div className={`${glassCard} w-full max-w-lg text-center animate-in slide-in-from-bottom-12 duration-700`}>
              <ShieldCheck size={64} className="text-[#C8A2C8] mx-auto mb-8 animate-pulse" />
              <h2 className="text-3xl md:text-4xl font-dancing mb-8 text-[#E6E6FA] italic">"The program requires a name to boot..."</h2>
              <input 
                type="text" 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Who are you, pretty girl?"
                className="w-full p-6 rounded-3xl bg-white/5 border-2 border-[#C8A2C8]/20 focus:border-[#C8A2C8] outline-none transition-all text-center text-2xl placeholder:text-[#C8A2C8]/30 font-dancing text-[#E6E6FA] mb-10"
              />
              {userName.toLowerCase().includes('anushka') && (
                <div className="animate-in zoom-in duration-700 w-full">
                  <p className="font-dancing text-3xl text-[#C8A2C8] mb-10">Identity Verified: Anushka.exe 💜</p>
                  <button onClick={nextScreen} className={primaryBtn}>Open Timeline <ArrowRight /></button>
                </div>
              )}
            </div>
          </div>
        );

      case Screen.HowWeMet:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8">
            <div className={`${glassCard} max-w-md text-center relative group`}>
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-24 h-24 bg-[#1A1230] rounded-full flex items-center justify-center border-4 border-[#C8A2C8]/30 shadow-2xl">
                <span className="text-5xl">💒</span>
              </div>
              <div className="mt-12 space-y-6">
                <p className="text-xs font-black uppercase tracking-[0.4em] text-[#C8A2C8]">Origin Coordinate: Baliya</p>
                <h2 className="text-4xl md:text-5xl font-dancing font-bold text-[#E6E6FA] leading-tight">From That Wedding...</h2>
                <p className="text-[#C8A2C8]/70 italic text-2xl mb-12 font-dancing leading-relaxed">
                  "I was just another guest at a wedding in Baliya, until I saw you. That single day reset my entire world's logic."
                </p>
                <button onClick={nextScreen} className={primaryBtn}>Next Chapter <ArrowRight /></button>
              </div>
            </div>
          </div>
        );

      case Screen.FirstImpression:
        return (
          <div className="flex flex-col min-h-screen bg-[#0F0A1E] relative">
            <div className="flex flex-col md:flex-row flex-1 w-full">
              <div className="md:flex-1 bg-[#1A1230] flex flex-col items-center justify-center p-8 md:p-12 gap-8 border-b md:border-b-0 md:border-r border-[#C8A2C8]/10">
                <h3 className="font-dancing text-6xl text-[#C8A2C8] text-center">Visual Snapshot</h3>
                <div className="space-y-4 w-full max-w-xs">
                  {['Unmatched Grace ✨', 'Playful Mystery 😌', 'Radiant Smile'].map((item, i) => (
                    <div key={item} className="p-6 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl text-center text-[#E6E6FA] font-bold text-xl animate-in slide-in-from-left" style={{ animationDelay: `${i*200}ms` }}>{item}</div>
                  ))}
                </div>
              </div>
              <div className="md:flex-1 bg-[#0F0A1E] flex flex-col items-center justify-center p-8 md:p-12 gap-8 mb-32 md:mb-0">
                <h3 className="font-dancing text-6xl text-[#C8A2C8] text-center">System Impact</h3>
                <div className="space-y-4 w-full max-w-xs">
                  {['CPU Overload 🦋', 'Instant Connection 🔥', 'Forever Mode: ON'].map((item, i) => (
                    <div key={item} className="p-6 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl text-center text-[#E6E6FA] font-bold text-xl animate-in slide-in-from-right" style={{ animationDelay: `${i*200}ms` }}>{item}</div>
                  ))}
                </div>
              </div>
            </div>
            <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-20 px-8 w-full flex justify-center">
              <button onClick={() => { setShowHearts(true); setTimeout(nextScreen, 1500); }} className="bg-[#9370DB] text-white py-6 px-12 rounded-full font-dancing text-3xl md:text-4xl shadow-2xl active:scale-95 transition-all w-full md:w-auto">Analyze Spark ❤️</button>
            </div>
            {showHearts && <HeartBackground />}
          </div>
        );

      case Screen.CompatibilityCompiler:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] text-white p-10">
            <div className="w-full max-w-xl space-y-12">
               <div className="flex items-center gap-4 text-[#C8A2C8] font-bold uppercase tracking-widest text-xs">
                  <HeartPulse className="animate-pulse" size={20} /> <span>Syncing Core Rhythms...</span>
               </div>
               <div className="space-y-8">
                  <div className="flex justify-between items-end">
                     <p className="text-4xl font-dancing text-[#E6E6FA] italic leading-tight">
                       "{['Identifying Spark', 'Calibrating Chemistry', 'Analyzing Resonance', 'Synchronized!'][compPhase]}"
                     </p>
                     <span className="text-6xl font-black text-[#C8A2C8] lavender-text-glow">{compProgress}%</span>
                  </div>
                  <div className="h-6 w-full bg-white/5 rounded-full overflow-hidden border border-[#C8A2C8]/20 p-1">
                     <div className="h-full bg-gradient-to-r from-[#9370DB] to-[#C8A2C8] shadow-[0_0_20px_#C8A2C8] rounded-full progress-bounce" style={{ width: `${compProgress}%` }} />
                  </div>
               </div>
               {compPhase === 3 && compProgress === 100 && (
                 <div className="animate-in zoom-in duration-700 text-center pt-8">
                    <button onClick={nextScreen} className={primaryBtn}>Results Verified <ArrowRight /></button>
                 </div>
               )}
            </div>
          </div>
        );

      case Screen.WhenSheProposed:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] text-white p-10">
            <div className="max-w-md w-full text-center space-y-12">
              <Typewriter text="The First Leap..." speed={80} className="text-5xl block font-dancing text-[#C8A2C8]" />
              <div className={`${glassCard} p-12 relative animate-in fade-in duration-1000 delay-[2500ms]`}>
                 <p className="text-4xl font-dancing italic leading-tight text-[#E6E6FA]">"You chose us before I even found the courage to speak. You were the brave one, and it changed my entire life."</p>
              </div>
              <button onClick={nextScreen} className={primaryBtn + " mx-auto animate-in slide-in-from-bottom-10 delay-[3500ms] fill-mode-both"}>Next Memory <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.FirstFight:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-10">
            <h2 className="text-5xl font-dancing text-[#E6E6FA] mb-16 text-center font-bold">The Argument Master? 🥊</h2>
            <div className="flex flex-col gap-6 w-full max-w-sm">
              <button onClick={nextScreen} className="p-8 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl border-b-8 border-[#9370DB]/40 flex items-center justify-between group active:scale-95 transition-all">
                <span className="text-3xl font-black text-white">Anushka</span>
                <span className="text-purple-400 font-bold text-xs uppercase tracking-widest px-4 py-2 bg-purple-400/10 rounded-xl">THE BOSS 👑</span>
              </button>
              <button onClick={nextScreen} className="p-8 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl border-b-8 border-white/40 flex items-center justify-between group active:scale-95 transition-all">
                <span className="text-3xl font-black text-white">Pikachu</span>
                <span className="text-gray-400 font-bold text-xs uppercase tracking-widest px-4 py-2 bg-white/10 rounded-xl">DEFEATED 😭</span>
              </button>
            </div>
          </div>
        );

      case Screen.AngerSimulator:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-10">
            <div className="max-w-md text-center">
              <h2 className="text-4xl font-dancing text-[#E6E6FA] mb-16">The Anushka Storm 😤</h2>
              <div className="relative mb-16 h-64 flex items-center justify-center">
                <div className="absolute w-64 h-64 bg-[#C8A2C8]/20 rounded-full blur-[80px] animate-pulse"></div>
                {angerStage === 0 && <CloudLightning size={160} className="text-gray-400 animate-bounce relative z-10" />}
                {angerStage === 1 && <span className="text-[12rem] animate-pulse relative z-10 drop-shadow-2xl">📵</span>}
                {angerStage === 2 && <HeartPulse size={200} className="text-[#C8A2C8] animate-in zoom-in relative z-10 drop-shadow-2xl" />}
              </div>
              <div className="h-32 flex items-center justify-center text-3xl font-dancing text-[#C8A2C8]">
                {angerStage === 0 ? "I'm not talking to you! 😤" : angerStage === 1 ? "Entering Dark Mode... 📵" : "But you're too cute to stay mad at. 💜"}
              </div>
              <div className="mt-12">
                {angerStage < 2 ? (
                  <button onClick={() => setAngerStage(s => s + 1)} className={primaryBtn + " mx-auto"}>Melt The Ice</button>
                ) : (
                  <button onClick={nextScreen} className={primaryBtn + " mx-auto"}>Back To Peace <ArrowRight /></button>
                )}
              </div>
            </div>
          </div>
        );

      case Screen.HeartbeatSync:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-10">
            <h2 className="text-4xl font-dancing text-[#C8A2C8] mb-20 italic text-center">"Every beat is a line of code written for you."</h2>
            <div 
              className={`relative flex items-center justify-center transition-all duration-1000 ${isHeartCalm ? 'scale-90' : 'scale-125'}`}
              onMouseDown={() => setIsHeartCalm(true)}
              onMouseUp={() => setIsHeartCalm(false)}
              onTouchStart={() => setIsHeartCalm(true)}
              onTouchEnd={() => setIsHeartCalm(false)}
            >
              <div className={`absolute inset-0 rounded-full border-4 border-[#C8A2C8]/30 transition-all duration-500 ${isHeartCalm ? 'opacity-10 scale-100' : 'animate-[ping_1s_infinite] opacity-40 scale-150'}`}></div>
              <Heart size={200} fill={isHeartCalm ? "#9370DB" : "#EF4444"} className={`transition-colors duration-500 drop-shadow-[0_0_50px_rgba(200,162,200,0.5)] ${isHeartCalm ? 'animate-pulse' : 'animate-[pulse_0.4s_infinite]'}`} />
            </div>
            <p className="mt-16 text-gray-400 italic font-dancing text-2xl text-center">{isHeartCalm ? "Connection Stable." : "Touch the heart to stabilize the sync..."}</p>
            {isHeartCalm && <button onClick={nextScreen} className="mt-12 bg-white text-black py-4 px-12 rounded-full font-bold uppercase tracking-widest animate-in fade-in transition-all active:scale-95">Proceed <ArrowRight className="inline ml-2" /></button>}
          </div>
        );

      case Screen.TimeEffort:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-6 text-white">
            <div className={`${glassCard} w-full max-w-xl`}>
              <div className="text-center mb-10">
                 <Clock className="text-[#C8A2C8] mx-auto mb-4" size={48} />
                 <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold mb-2">My Time Allocation</h2>
                 <p className="text-[10px] text-[#C8A2C8] tracking-[0.5em] uppercase font-black opacity-60">System Priorities</p>
              </div>
              <div className="space-y-8 mb-12">
                {TIME_SLOTS.map((slot, idx) => (
                  <div key={slot.label} className="animate-in slide-in-from-left w-full" style={{ animationDelay: `${idx * 150}ms` }}>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-black uppercase text-gray-400 tracking-wider flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: slot.color }}></div> {slot.label}
                       </span>
                       <span className="text-base font-bold text-white">{slot.hours}h</span>
                    </div>
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-[#C8A2C8]/20 p-0.5">
                       <div className="h-full rounded-full progress-bounce shadow-[0_0_15px_currentColor]" style={{ width: `${(slot.hours/24)*100}%`, backgroundColor: slot.color, color: slot.color }} />
                    </div>
                    {slot.label.includes('You') && <p className="text-[10px] text-[#C8A2C8] font-bold mt-2 uppercase italic animate-pulse tracking-widest">CRITICAL MISSION: Loving Anushka</p>}
                  </div>
                ))}
              </div>
              <button onClick={nextScreen} className={primaryBtn + " mx-auto"}>Enter Our Universe <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.MemoryMap:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-6 relative overflow-hidden">
            <div className="text-center mb-16 relative z-10">
               <h2 className="text-6xl font-dancing text-[#E6E6FA] font-bold leading-tight">The Memory Galaxy</h2>
               <p className="text-xs text-[#C8A2C8] font-black tracking-[0.6em] uppercase mt-2">Floating Constellations</p>
            </div>
            <div className="relative w-full max-w-lg aspect-square bg-[#1A1230]/40 backdrop-blur-md rounded-full border border-[#C8A2C8]/20 p-8 z-10 shadow-[0_0_100px_rgba(200,162,200,0.1)]">
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                  <path d="M 20,20 Q 50,5 80,40 T 40,85" fill="none" stroke="url(#g)" strokeWidth="0.5" className="constellation-line animate-pulse" />
                  <defs><linearGradient id="g"><stop offset="0%" stopColor="#9370DB"/><stop offset="100%" stopColor="#C8A2C8"/></linearGradient></defs>
               </svg>
               <div className="relative h-full w-full">
                  <div className="absolute top-[10%] left-[10%] group cursor-pointer hover:scale-110 transition-transform">
                    <Stars className="text-[#C8A2C8] group-hover:drop-shadow-[0_0_20px_#C8A2C8]" size={56} />
                    <div className="absolute -bottom-16 left-0 w-48 bg-[#1A1230]/90 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] backdrop-blur-md border border-[#C8A2C8]/30 z-20">Baliya: The Big Bang of Us.</div>
                  </div>
                  <div className="absolute top-[35%] right-[10%] group cursor-pointer hover:scale-110 transition-transform">
                    <Star className="text-[#C8A2C8] group-hover:drop-shadow-[0_0_25px_#C8A2C8]" size={64} fill="#9370DB" />
                    <div className="absolute -bottom-16 right-0 w-48 bg-[#1A1230]/90 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] text-right backdrop-blur-md border border-[#C8A2C8]/30 z-20">6th April: Our Anniversary Sun.</div>
                  </div>
                  <div className="absolute bottom-[10%] left-[30%] group cursor-pointer hover:scale-110 transition-transform">
                    <Rocket className="text-[#C8A2C8] group-hover:drop-shadow-[0_0_20px_#C8A2C8]" size={48} />
                    <div className="absolute -top-16 left-0 w-48 bg-[#1A1230]/90 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] backdrop-blur-md border border-[#C8A2C8]/30 z-20">Midnight Talks: Space Travels.</div>
                  </div>
               </div>
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16 shadow-[0_0_80px_rgba(200,162,200,0.2)]"}>Take The Truth Test <ArrowRight /></button>
          </div>
        );

      case Screen.InteractiveQuiz:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <h2 className="text-5xl font-dancing text-[#E6E6FA] mb-12 font-bold leading-tight">The Truth Quiz 🎲</h2>
            <div className={`${glassCard} w-full max-w-md p-12`}>
              <p className="text-3xl mb-16 text-[#E6E6FA] italic font-dancing leading-relaxed">"{QUIZ_QUESTIONS[quizIndex].question}"</p>
              <div className="space-y-6 w-full">
                {QUIZ_QUESTIONS[quizIndex].options.map(opt => (
                  <button key={opt} onClick={() => handleQuizAnswer(opt)} className="w-full p-8 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl font-black text-xs uppercase tracking-widest text-[#E6E6FA] hover:bg-[#9370DB] transition-all active:scale-95 shadow-xl">{opt}</button>
                ))}
              </div>
            </div>
          </div>
        );

      case Screen.InsightReveal:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
             <div className="max-w-lg w-full space-y-12">
                <BrainCircuit size={80} className="text-[#C8A2C8] mx-auto animate-pulse" />
                <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold leading-tight">Relationship Analysis</h2>
                <div className={`${glassCard} p-12 space-y-8`}>
                   <p className="text-[#C8A2C8] font-black uppercase tracking-widest text-xs">Profile: {loveAnalysis.profile}</p>
                   <p className="text-2xl font-dancing italic text-[#E6E6FA] leading-relaxed">"{loveAnalysis.detail}"</p>
                </div>
                <button onClick={nextScreen} className={primaryBtn + " mx-auto"}>Open The Midnight Note <ArrowRight /></button>
             </div>
          </div>
        );

      case Screen.AILoveLetter:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <div className="max-w-xl w-full space-y-12">
              <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold leading-tight">A Midnight Note 💌</h2>
              <div className="flex flex-wrap gap-4 justify-center">
                {MOODS.map(m => (
                  <button 
                    key={m.label} 
                    onClick={() => setSelectedMood(m)}
                    className={`px-6 py-3 rounded-full text-sm font-bold transition-all border ${selectedMood.label === m.label ? 'bg-[#9370DB] border-[#C8A2C8] text-white shadow-lg scale-105' : 'bg-white/5 border-[#C8A2C8]/20 text-[#C8A2C8]'}`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <div className={`${glassCard} p-12 min-h-[300px] flex items-center justify-center relative shadow-[0_0_80px_rgba(200,162,200,0.1)]`}>
                {generatingLetter ? (
                  <div className="flex flex-col items-center gap-6">
                    <Wand2 size={48} className="text-[#C8A2C8] animate-spin" />
                    <p className="font-dancing text-2xl text-[#C8A2C8]">Pikachu is writing for you...</p>
                  </div>
                ) : aiLetter ? (
                  <p className="text-2xl font-dancing italic text-[#E6E6FA] leading-relaxed animate-in fade-in duration-700">"{aiLetter}"</p>
                ) : (
                  <p className="text-2xl font-dancing italic text-[#C8A2C8]/40 leading-relaxed">Select a mood and I'll write you something special.</p>
                )}
              </div>
              <div className="flex flex-col md:flex-row gap-6 justify-center">
                <button onClick={generateLoveLetter} disabled={generatingLetter} className={primaryBtn}>
                  {aiLetter ? 'Write New Note' : 'Generate Note'} <Wand2 size={20} />
                </button>
                {aiLetter && <button onClick={nextScreen} className={primaryBtn}>Safe Access <ArrowRight /></button>}
              </div>
            </div>
          </div>
        );

      case Screen.AnniversaryLock:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-10 text-center">
             <div className="max-w-md w-full space-y-12 animate-in zoom-in">
                <div className={`p-12 rounded-full border-4 transition-all duration-500 mx-auto w-40 h-40 flex items-center justify-center ${keyError ? 'border-red-500 animate-shake' : 'border-[#C8A2C8]/30 shadow-[0_0_50px_rgba(200,162,200,0.2)]'}`}>
                   <Lock size={64} className={keyError ? 'text-red-500' : 'text-[#C8A2C8]'} />
                </div>
                <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold leading-tight">The Safe Key</h2>
                <p className="text-[#C8A2C8]/70 italic text-2xl font-dancing">"Enter the date it all began (DDMM)"</p>
                <div className="relative">
                   <input 
                    type="password" 
                    maxLength={4}
                    inputMode="numeric"
                    value={safeKey}
                    onChange={(e) => setSafeKey(e.target.value.replace(/\D/g, ''))}
                    onKeyPress={(e) => e.key === 'Enter' && handleKeySubmit()}
                    placeholder="****"
                    className="w-full bg-white/5 border-2 border-[#C8A2C8]/20 rounded-[2rem] p-8 text-center text-5xl tracking-[1em] focus:border-[#C8A2C8] outline-none transition-all text-[#E6E6FA] font-mono shadow-inner"
                   />
                </div>
                <button onClick={handleKeySubmit} className={primaryBtn + " w-full"}>Unlock Memories</button>
             </div>
          </div>
        );

      case Screen.SecretVault:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <h2 className="text-6xl font-dancing text-[#E6E6FA] mb-16 font-bold leading-tight">The Secret Vault 💎</h2>
            <div className="grid grid-cols-1 gap-8 w-full max-w-md">
               {[{ icon: <ImageIcon size={48} />, title: "Baliya Log", body: "I wasn't just attending a wedding that day. I was attending the launch of my favorite chapter." },
                 { icon: <MessageCircle size={48} />, title: "3 AM Archives", body: "Every sleepy 3 AM word, every 'miss you' text—they aren't just data. They're my home." }].map((s, idx) => (
                 <div key={idx} onClick={() => setSelectedSecret(idx)} className={`p-10 rounded-[3rem] border transition-all duration-700 cursor-pointer text-center ${selectedSecret === idx ? 'bg-[#9370DB] border-[#C8A2C8] shadow-2xl scale-105' : 'bg-white/5 border-white/10'}`}>
                    <div className="text-[#C8A2C8] mb-4 mx-auto w-fit">{s.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                    {selectedSecret === idx && <p className="text-lg italic font-dancing text-white animate-in slide-in-from-top-4 leading-relaxed mt-4">"{s.body}"</p>}
                 </div>
               ))}
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16 mx-auto"}>Record Time Capsule <ArrowRight /></button>
          </div>
        );

      case Screen.VoiceCapsule:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <div className="max-w-md w-full space-y-12">
              <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold leading-tight">Voice Capsule 🎙️</h2>
              <p className="text-[#C8A2C8]/70 italic text-xl font-dancing leading-relaxed">"Record a message for our future self on the next 6th April."</p>
              <div className={`${glassCard} p-16 flex flex-col items-center justify-center gap-10 shadow-[0_0_80px_rgba(200,162,200,0.1)]`}>
                <div className={`w-32 h-32 rounded-full flex items-center justify-center transition-all border-4 ${isRecording ? 'bg-red-500/20 border-red-500 animate-pulse' : 'bg-purple-600/10 border-[#C8A2C8]/30 shadow-xl'}`}>
                  {isRecording ? <Mic size={64} className="text-red-500" /> : <Mic size={64} className="text-[#C8A2C8]" />}
                </div>
                {recordedBlob && (
                  <div className="w-full bg-white/5 p-4 rounded-2xl flex items-center gap-4 animate-in zoom-in border border-white/10">
                    <Play size={24} className="text-[#C8A2C8] cursor-pointer" onClick={() => { const audio = new Audio(recordedBlob); audio.play(); }} />
                    <div className="flex-1 h-2 bg-white/10 rounded-full overflow-hidden"><div className="h-full bg-[#9370DB] w-1/2 rounded-full"></div></div>
                    <span className="text-[10px] text-gray-500 font-mono tracking-tighter">VOICE_MEM.CAP</span>
                  </div>
                )}
                <div className="flex gap-4">
                  {!isRecording ? (
                    <button onClick={startRecording} className="p-6 bg-[#9370DB] text-white rounded-full shadow-2xl active:scale-95 transition-all"><Mic size={32} /></button>
                  ) : (
                    <button onClick={stopRecording} className="p-6 bg-red-600 text-white rounded-full shadow-2xl active:scale-95 transition-all"><MicOff size={32} /></button>
                  )}
                </div>
              </div>
              <button onClick={nextScreen} className={primaryBtn + " mx-auto"}>Save & Proceed <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.ComplimentGenerator:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <div className="max-w-md text-center space-y-16 w-full">
               <h2 className="text-4xl md:text-5xl font-dancing text-[#C8A2C8] font-bold leading-tight">Infinite Realities 🎰</h2>
               <div className={`${glassCard} p-16 min-h-[220px] flex items-center justify-center shadow-[0_0_100px_rgba(200,162,200,0.05)]`}>
                  <p className="text-3xl md:text-4xl font-dancing text-[#E6E6FA] animate-in zoom-in italic leading-relaxed">"{randomCompliment}"</p>
               </div>
               <div className="flex flex-col gap-6 items-center">
                  <button onClick={() => setRandomCompliment(COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)])} className={primaryBtn}>Reveal Another <RefreshCw size={24} /></button>
                  <button onClick={nextScreen} className="text-[10px] text-[#C8A2C8] uppercase tracking-[1em] font-black opacity-40 hover:opacity-100 transition-opacity">To Our Roadmap</button>
               </div>
            </div>
          </div>
        );

      case Screen.SharedWishlist:
        return (
          <div className="flex flex-col min-h-screen bg-[#0F0A1E] text-white">
            <div className="p-12 bg-[#1A1230] border-b border-[#C8A2C8]/20 text-center sticky top-0 z-20 shadow-xl">
              <h2 className="text-5xl md:text-6xl font-dancing text-[#E6E6FA] font-bold mb-4">Our Roadmap</h2>
              <div className="flex bg-white/5 p-2 rounded-full border border-white/10 w-full max-w-md mx-auto">
                 {(['Pikachu', 'Anushka'] as const).map(p => (
                   <button key={p} onClick={() => setActivePersona(p)} className={`flex-1 py-4 rounded-full text-xs font-black uppercase transition-all ${activePersona === p ? 'bg-[#9370DB] text-white shadow-xl scale-105' : 'text-[#C8A2C8]/40'}`}>{p}</button>
                 ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-10 py-16 space-y-8 max-w-2xl mx-auto w-full">
              {wishlist.length === 0 ? <div className="text-center italic opacity-20 font-dancing text-4xl mt-12">No dreams added yet... write our future.</div> : 
                wishlist.map(item => (
                  <div key={item.id} className="flex items-center gap-6 p-10 bg-white/5 rounded-[3rem] border border-white/10 shadow-2xl group hover:bg-white/10 transition-all">
                    <button onClick={() => toggleWish(item.id)} className="shrink-0">{item.completed ? <CheckCircle2 className="text-green-400" size={36} /> : <div className="w-9 h-9 border-2 border-[#C8A2C8]/30 rounded-xl" />}</button>
                    <div className="flex-1 min-w-0"><p className={`text-3xl font-bold truncate ${item.completed ? 'line-through opacity-30 italic' : ''}`}>{item.text}</p><span className="text-[10px] text-[#C8A2C8] uppercase tracking-widest font-black mt-2 inline-block">BY {item.addedBy}</span></div>
                    <button onClick={() => setWishlist(wishlist.filter(w => w.id !== item.id))} className="text-gray-600 hover:text-red-500 transition-colors"><Trash2 size={24} /></button>
                  </div>
                ))}
            </div>
            <div className="p-12 bg-gradient-to-t from-[#0F0A1E] to-transparent sticky bottom-0 z-20">
                <div className="flex gap-4 max-w-2xl mx-auto items-center">
                  <input type="text" value={wishInput} onChange={e => setWishInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && addWish()} placeholder="Plan a memory..." className="flex-1 px-8 py-6 rounded-full bg-white/5 border border-white/10 outline-none focus:border-[#C8A2C8] text-xl font-dancing italic text-[#E6E6FA] placeholder:text-gray-600" />
                  <button onClick={addWish} className="p-6 bg-[#9370DB] text-white rounded-full shadow-2xl active:scale-95 transition-all"><Plus size={32} /></button>
                </div>
                <button onClick={nextScreen} className="text-xs text-[#C8A2C8] uppercase tracking-[1em] font-black mt-10 w-full text-center opacity-40 hover:opacity-100 transition-opacity">Open Studio</button>
            </div>
          </div>
        );

      case Screen.MemoriesMontage:
        if (isMontagePlaying) {
          const item = montageItems[montageIndex];
          return (
            <div className="flex flex-col h-screen bg-black text-white relative">
              <div className="flex-1 flex items-center justify-center overflow-hidden">
                {item.type === 'image' ? <img src={item.url} className="max-h-full max-w-full animate-in zoom-in-95 duration-[5s] object-contain" /> : 
                  <video ref={videoRef} src={item.url} autoPlay onEnded={() => { if (montageIndex < montageItems.length - 1) setMontageIndex(i => i + 1); else setIsMontagePlaying(false); }} className="max-h-full max-w-full object-contain" />}
                <div className="absolute bottom-24 p-12 text-center bg-gradient-to-t from-black to-transparent w-full"><p className="text-4xl font-dancing italic drop-shadow-lg">{item.caption || "A fragment of our magic."}</p></div>
              </div>
              <div className="p-8 bg-zinc-950 flex justify-between items-center px-12 border-t border-white/10">
                <button onClick={() => { if (montageIndex > 0) setMontageIndex(i => i - 1); }} className="p-4 hover:bg-white/10 rounded-full transition-all"><Rewind size={40} /></button>
                <button onClick={togglePlayback} className="p-8 bg-white rounded-full text-black shadow-2xl transform active:scale-90 transition-all">{isPlaybackPaused ? <Play size={40} fill="black" /> : <Pause size={40} fill="black" />}</button>
                <button onClick={() => { if (montageIndex < montageItems.length - 1) setMontageIndex(i => i + 1); }} className="p-4 hover:bg-white/10 rounded-full transition-all"><FastForward size={40} /></button>
              </div>
              <button onClick={() => setIsMontagePlaying(false)} className="absolute top-8 right-8 p-4 bg-white/20 backdrop-blur-md rounded-full text-xs font-bold uppercase tracking-widest border border-white/20">Close Preview</button>
            </div>
          );
        }
        return (
          <div className="flex flex-col min-h-screen bg-[#0F0A1E] text-white">
            <div className="p-12 text-center border-b border-[#C8A2C8]/20 bg-[#1A1230] shadow-lg"><h2 className="text-5xl font-dancing font-bold leading-tight">The Studio 🎞️</h2></div>
            <div className="flex-1 overflow-y-auto p-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {montageItems.map((item, idx) => (
                <div key={item.id} className="relative bg-white/5 rounded-[2rem] overflow-hidden border border-white/10 group shadow-lg flex flex-col">
                   <div className="aspect-video bg-zinc-900 flex items-center justify-center overflow-hidden">
                    {item.type === 'image' ? <img src={item.url} className="w-full h-full object-cover" /> : <div className="flex flex-col items-center gap-4 text-white/30"><Play size={48} /><span>Video Loaded</span></div>}
                   </div>
                   <textarea placeholder="Write a memory line..." value={item.caption} onChange={e => { const ni = [...montageItems]; ni[idx].caption = e.target.value; setMontageItems(ni); }} className="w-full bg-transparent p-6 text-xl font-dancing border-t border-white/10 outline-none text-[#E6E6FA] h-24 resize-none" />
                   <button onClick={() => setMontageItems(montageItems.filter(m => m.id !== item.id))} className="absolute top-4 right-4 bg-red-500/80 p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                </div>
              ))}
              <label className="aspect-video rounded-[2rem] border-4 border-dashed border-[#C8A2C8]/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all group p-8">
                <Camera className="text-[#C8A2C8] mb-2 group-hover:scale-110 transition-transform" size={48} />
                <p className="text-xs uppercase font-black tracking-widest text-[#C8A2C8] text-center">Import Memory Fragment</p>
                <input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
            <div className="p-12 border-t border-[#C8A2C8]/20 flex flex-col gap-4 bg-gradient-to-t from-[#1A1230] to-transparent">
              <button onClick={() => { setMontageIndex(0); setIsMontagePlaying(true); }} disabled={montageItems.length === 0} className="w-full py-5 bg-white text-black rounded-full font-black uppercase text-xs tracking-[0.2em] disabled:opacity-30 shadow-2xl transition-all active:scale-95">Premier Story</button>
              <button onClick={nextScreen} className={primaryBtn}>Generate Love Receipt <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.LoveReceipt:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] p-8 text-center">
            <div className="w-full max-w-sm bg-white shadow-2xl receipt-jagged relative animate-in slide-in-from-bottom-20 duration-1000">
               <div className="p-10 md:p-12 font-mono text-black text-left">
                  <div className="text-center mb-10 border-b-2 border-dashed border-zinc-300 pb-8">
                    <h2 className="text-4xl font-black uppercase tracking-tighter">LOVE RECEIPT</h2>
                    <p className="text-[10px] mt-2 tracking-[0.4em] opacity-60">TRANS ID: ANUSHKA_FOREVER</p>
                    <p className="text-[8px] opacity-40">TIMESTAMP: 06 APRIL 2024</p>
                  </div>
                  <div className="space-y-4 mb-10 text-xs uppercase font-black">
                    <div className="flex justify-between"><span>Morning Sparks</span><span>MAXED</span></div>
                    <div className="flex justify-between"><span>3 AM Sessions</span><span>43,200H</span></div>
                    <div className="flex justify-between"><span>Laughter Events</span><span>UNLIMITED</span></div>
                    <div className="flex justify-between"><span>Bonding Sync</span><span>100%</span></div>
                  </div>
                  <div className="text-center border-t-2 border-dashed border-zinc-300 pt-8">
                    <div className="flex justify-between text-3xl font-black">
                      <span>TOTAL</span>
                      <span className="text-[#9370DB]">PRICELESS</span>
                    </div>
                  </div>
                  <div className="mt-8 text-center opacity-30 italic text-[10px]">
                    <p>"Verified by Pikachu. Protocol: Forever."</p>
                    <div className="mt-4 w-full h-8 flex justify-center gap-1">
                      {[1,2,3,4,2,3,4,1,3,2,4,2,3,1,4].map((h, i) => <div key={i} className="bg-black w-[1px]" style={{height: `${Math.random()*100}%`}}></div>)}
                    </div>
                  </div>
               </div>
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16 mx-auto"}>Open The Future <ArrowRight /></button>
          </div>
        );

      case Screen.FutureSimulator:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] text-white p-8 text-center">
            <h2 className="text-6xl md:text-7xl font-dancing text-[#C8A2C8] mb-20 font-bold leading-tight">The Horizon 🔮</h2>
            <div className="w-full max-w-xl space-y-8 relative">
               {[{ year: '2026', text: 'Traveling together until we run out of maps.', icon: <MapPin size={24} /> },
                 { year: '2027', text: 'Building a home made of our favorite memories.', icon: <Gift size={24} /> },
                 { year: '∞', text: 'Still the same us, just deeper in love.', icon: <Infinity size={24} /> }].map((item, idx) => (
                 <div key={item.year} className="flex gap-8 items-center animate-in slide-in-from-left duration-1000 fill-mode-both" style={{ animationDelay: `${idx * 400}ms` }}>
                    <div className="w-16 h-16 bg-[#9370DB] rounded-3xl flex items-center justify-center font-black text-sm shrink-0 shadow-lg border-2 border-white/10">{item.year}</div>
                    <div className="bg-white/5 p-8 rounded-[2.5rem] border border-[#C8A2C8]/10 flex-1 hover:bg-white/10 transition-all text-left flex items-center gap-4">
                      <div className="text-[#C8A2C8] shrink-0">{item.icon}</div>
                      <p className="text-2xl text-[#E6E6FA] italic font-dancing leading-relaxed">"{item.text}"</p>
                    </div>
                 </div>
               ))}
            </div>
            <button onClick={() => { handleConfetti(); nextScreen(); }} className={primaryBtn + " mt-20 py-8 text-2xl shadow-[0_0_80px_rgba(200,162,200,0.4)] mx-auto"}>I Promise Forever</button>
          </div>
        );

      case Screen.Anniversary:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-[#0F0A1E] text-white p-10 cursor-pointer overflow-hidden text-center" onClick={() => { handleConfetti(); nextScreen(); }}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,162,200,0.2),transparent)] scale-150 animate-pulse"></div>
            <p className="text-4xl tracking-[0.4em] uppercase opacity-60 font-dancing text-[#C8A2C8] mb-8">The Day My World Reset</p>
            <h2 className="text-[10rem] md:text-[14rem] font-dancing mb-10 drop-shadow-[0_0_50px_#C8A2C8] font-bold animate-in zoom-in leading-none">6 April</h2>
            <div className="mt-20 p-8 px-16 border-2 border-[#C8A2C8]/30 rounded-full animate-bounce backdrop-blur-xl text-xl font-black tracking-[0.8em] uppercase hover:bg-white hover:text-black transition-all">CELEBRATE US</div>
          </div>
        );

      case Screen.ForeverPromise:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-black text-white p-10 text-center relative overflow-hidden">
             <div className="max-w-2xl space-y-16 z-10">
               <Typewriter text="Every laugh." speed={120} className="block text-5xl font-dancing text-[#C8A2C8] opacity-40" />
               <Typewriter text="Every struggle." speed={120} delay={1800} className="block text-5xl font-dancing text-[#C8A2C8] opacity-40" />
               <Typewriter text="Only you." speed={150} delay={3600} className="block text-[8rem] md:text-[14rem] font-dancing font-bold text-white drop-shadow-[0_0_80px_#C8A2C8] leading-none" />
               <div className="mt-48 animate-in fade-in duration-[4000ms] delay-[5500ms] flex flex-col items-center gap-20">
                 <div className="p-16 border border-[#C8A2C8]/20 rounded-[5rem] bg-white/[0.02] backdrop-blur-3xl shadow-2xl max-w-lg relative">
                    <Quote className="absolute -top-6 -left-6 text-[#C8A2C8]/20 w-20 h-20" />
                    <p className="text-gray-300 italic text-3xl md:text-4xl leading-relaxed font-dancing font-medium relative z-10">"Let's write a billion more lines of our story together. Anushka.exe is the only favorite system I'll ever need."</p>
                 </div>
                 <button onClick={resetProgram} className="flex items-center gap-8 text-[#C8A2C8] text-xs uppercase font-black tracking-[1.2em] p-8 px-16 border border-[#C8A2C8]/40 rounded-full hover:bg-[#C8A2C8]/10 backdrop-blur-3xl shadow-2xl transition-all active:scale-95"><RotateCcw size={28} /> Re-Initialize Story</button>
               </div>
             </div>
             <HeartBackground />
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen transition-colors duration-500 selection:bg-[#9370DB] selection:text-white overflow-x-hidden relative lavender-gradient flex flex-col">
      {/* Love Battery HUD - Responsive positions */}
      <div className="fixed top-6 right-6 z-[100] flex items-center gap-3 bg-black/40 backdrop-blur-xl px-5 py-3 rounded-full border border-white/10 shadow-2xl group">
        <span className="hidden sm:inline text-[10px] font-black uppercase text-[#C8A2C8] tracking-widest opacity-0 group-hover:opacity-100 transition-opacity">Bond Charge</span>
        {progressPercent < 33 ? <Battery size={24} className="text-red-400 animate-pulse" /> : progressPercent < 75 ? <BatteryMedium size={24} className="text-[#C8A2C8]" /> : <BatteryFull size={24} className="text-[#9370DB] animate-pulse" />}
        <span className="text-xs font-black text-white">{Math.round(progressPercent)}%</span>
      </div>

      <div className="fixed top-0 left-0 w-full h-1.5 bg-white/5 z-[100] opacity-30">
        <div className="h-full bg-gradient-to-r from-[#9370DB] to-[#C8A2C8] shadow-[0_0_20px_#C8A2C8] transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }}></div>
      </div>
      
      {/* Dynamic Screen Container */}
      <main className="flex-1 flex flex-col relative z-10">
        {renderScreen()}
      </main>
    </div>
  );
};

export default App;