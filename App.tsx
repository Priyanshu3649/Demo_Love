import React, { useState, useCallback, useEffect, useRef, useMemo } from 'react';
import { Screen, Memory, QuizQuestion, MontageItem, WishlistItem, MusicTrack, WishlistFilter } from './types';
import { MEMORIES, QUIZ_QUESTIONS, TIME_SLOTS } from './constants';
import { Typewriter } from './components/Typewriter';
import { HeartBackground } from './components/HeartBackground';
import { 
  Heart, Clock, Sparkles, Volume2,
  ArrowRight, Plus, Trash2, Camera, Play, CheckCircle2, 
  User, Pause, RotateCcw, FastForward, Rewind,
  MapPin, CloudLightning, HeartPulse, RefreshCw,
  Star, Image as ImageIcon, MessageCircle, Gift, BarChart3, Zap, ShieldCheck, Stars, Rocket, BrainCircuit, Lock, Key
} from 'lucide-react';

const COMPLIMENTS = [
  "You're my safest place 💜",
  "Your voice fixes my day 📞",
  "Your gussa is cute 😤",
  "You're my home 🏠",
  "I'm so proud of you ✨",
  "You make every moment special 💒",
  "Your eyes hold the universe 🌌",
  "My heart only listens to you 🎵"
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
  Screen.AnniversaryLock,
  Screen.SecretVault,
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
  const [randomCompliment, setRandomCompliment] = useState(COMPLIMENTS[0]);
  const [selectedSecret, setSelectedSecret] = useState<number | null>(null);
  const [safeKey, setSafeKey] = useState('');
  const [keyError, setKeyError] = useState(false);

  const currentIndex = STORY_FLOW.indexOf(currentScreen);
  const progressPercent = ((currentIndex + 1) / STORY_FLOW.length) * 100;

  const nextScreen = useCallback(() => {
    if (currentIndex < STORY_FLOW.length - 1) {
      setCurrentScreen(STORY_FLOW[currentIndex + 1]);
    }
  }, [currentIndex]);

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
    let detail = "";

    if (lovesMost.includes('Pikachu') && isCuter.includes('Anushka')) {
      profile = "The Princess & Her Guardian";
      detail = "The data is clear: One person is the designated heart-stealer (you), and the other is the dedicated protector of that heart.";
    } else {
      profile = "The Double-Trouble Duo";
      detail = "Our sync levels are off the charts. We might fight about who is cuter, but the truth is we're both winners in this program.";
    }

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

  const addWish = () => {
    if (!wishInput.trim()) return;
    setWishlist([{ id: Date.now().toString(), text: wishInput, addedBy: activePersona, completed: false }, ...wishlist]);
    setWishInput('');
  };

  const toggleWish = (id: string) => {
    setWishlist(wishlist.map(item => item.id === id ? { ...item, completed: !item.completed } : item));
  };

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
    const glassCard = "bg-[#1A1230]/40 backdrop-blur-3xl shadow-2xl rounded-[3rem] p-8 md:p-12 border border-[#C8A2C8]/30 transition-all duration-700 neon-lavender";
    const primaryBtn = "bg-[#9370DB] text-white py-5 px-10 rounded-full shadow-[0_0_20px_rgba(147,112,219,0.5)] hover:bg-[#C8A2C8] active:scale-95 transition-all flex items-center justify-center gap-4 font-bold text-lg w-full md:w-auto transform";

    switch (currentScreen) {
      case Screen.Loading:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-6 cursor-pointer" onClick={nextScreen}>
            <div className="max-w-md w-full text-center space-y-12 animate-in fade-in zoom-in duration-1000">
              <div className="relative inline-block group">
                <div className="absolute inset-0 bg-[#C8A2C8] blur-[80px] opacity-20"></div>
                <Heart size={80} fill="#C8A2C8" className="text-[#E6E6FA] animate-pulse relative z-10" />
              </div>
              <div className="space-y-6">
                <Typewriter text="Initializing... 💜" speed={60} className="block text-xl italic text-[#C8A2C8]/70 font-dancing" />
                <h1 className="text-5xl md:text-7xl font-dancing font-bold text-[#E6E6FA] lavender-text-glow leading-tight">
                  Our Story: A Love Timeline 💜
                </h1>
              </div>
              <div className="mt-40 opacity-0 animate-in fade-in duration-1000 delay-[5000ms] flex flex-col items-center gap-6">
                 <div className="w-1 h-20 bg-gradient-to-b from-[#C8A2C8] to-transparent rounded-full animate-bounce"></div>
                 <p className="text-[10px] tracking-[0.8em] uppercase text-[#C8A2C8] font-black">Unlock Our Memories</p>
              </div>
            </div>
          </div>
        );

      case Screen.NamePersonalization:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-6 relative">
            <div className={`${glassCard} w-full max-w-lg text-center animate-in slide-in-from-bottom-12 duration-700`}>
              <ShieldCheck size={64} className="text-[#C8A2C8] mx-auto mb-8 animate-pulse" />
              <h2 className="text-4xl font-dancing mb-8 text-[#E6E6FA] italic">"The program requires a name to boot..."</h2>
              <input 
                type="text" 
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                placeholder="Enter your name, pretty girl"
                className="w-full p-6 rounded-3xl bg-white/5 border-2 border-[#C8A2C8]/20 focus:border-[#C8A2C8] outline-none transition-all text-center text-2xl placeholder:text-[#C8A2C8]/30 font-dancing text-[#E6E6FA] mb-10"
              />
              {userName.toLowerCase().includes('anushka') && (
                <div className="animate-in zoom-in duration-700">
                  <p className="font-dancing text-3xl text-[#C8A2C8] mb-10">Identity Verified: Anushka.exe 💜</p>
                  <button onClick={nextScreen} className={primaryBtn}>Initiate Timeline <ArrowRight /></button>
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
                <p className="text-xs font-black uppercase tracking-[0.4em] text-[#C8A2C8]">Origin Point: Baliya</p>
                <h2 className="text-5xl font-dancing font-bold text-[#E6E6FA] leading-tight">That Wedding...</h2>
                <p className="text-[#C8A2C8]/70 italic text-2xl mb-12 font-dancing leading-relaxed">
                  "I was just another line of code until I saw you. Baliya wasn't just a location; it was where my universe finally rendered correctly."
                </p>
                <button onClick={nextScreen} className={primaryBtn}>Proceed <ArrowRight /></button>
              </div>
            </div>
          </div>
        );

      case Screen.FirstImpression:
        return (
          <div className="flex flex-col h-screen overflow-hidden bg-[#0F0A1E]">
            <div className="grid grid-cols-1 md:grid-cols-2 h-full">
              <div className="bg-[#1A1230] flex flex-col items-center justify-center p-12 gap-8 border-r border-[#C8A2C8]/10">
                <h3 className="font-dancing text-6xl text-[#C8A2C8]">Visual Data</h3>
                <div className="space-y-4 w-full max-w-xs">
                  {['Graceful Aura ✨', 'Slightly Intimidating 😌', 'Million-Watt Smile'].map((item, i) => (
                    <div key={item} className="p-6 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl text-center text-[#E6E6FA] font-bold text-xl animate-in slide-in-from-left" style={{ animationDelay: `${i*200}ms` }}>{item}</div>
                  ))}
                </div>
              </div>
              <div className="bg-[#0F0A1E] flex flex-col items-center justify-center p-12 gap-8">
                <h3 className="font-dancing text-6xl text-[#C8A2C8]">Emotional Data</h3>
                <div className="space-y-4 w-full max-w-xs">
                  {['Butterfly Overload 🦋', 'Instant Connection 🔥', 'A Quiet "Forever"'].map((item, i) => (
                    <div key={item} className="p-6 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl text-center text-[#E6E6FA] font-bold text-xl animate-in slide-in-from-right" style={{ animationDelay: `${i*200}ms` }}>{item}</div>
                  ))}
                </div>
              </div>
            </div>
            <button onClick={() => { setShowHearts(true); setTimeout(nextScreen, 1500); }} className="absolute bottom-12 left-1/2 -translate-x-1/2 bg-[#9370DB] text-white p-10 px-16 rounded-full font-dancing text-4xl shadow-2xl active:scale-95 transition-all z-20">Cross-Check Data ❤️</button>
            {showHearts && <HeartBackground />}
          </div>
        );

      case Screen.CompatibilityCompiler:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-10">
            <div className="w-full max-w-xl space-y-12">
               <div className="flex items-center gap-4 text-[#C8A2C8] font-bold uppercase tracking-widest text-xs">
                  <HeartPulse className="animate-pulse" /> <span>Syncing Core Hearts...</span>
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
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-10">
            <div className="max-w-md w-full text-center space-y-12">
              <Typewriter text="The First Confession..." speed={80} className="text-5xl block font-dancing text-[#C8A2C8]" />
              <div className={`${glassCard} p-12 relative animate-in fade-in duration-1000 delay-[2500ms]`}>
                 <p className="text-4xl font-dancing italic leading-tight text-[#E6E6FA]">"You spoke the truth before I could find the words. You were the brave one, and it changed my entire world."</p>
              </div>
              <button onClick={nextScreen} className={primaryBtn + " animate-in slide-in-from-bottom-10 delay-[3500ms] fill-mode-both"}>Next Memory <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.FirstFight:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-10">
            <h2 className="text-5xl font-dancing text-[#E6E6FA] mb-16 text-center font-bold">The Argument Master? 🥊</h2>
            <div className="flex flex-col gap-6 w-full max-w-sm">
              <button onClick={nextScreen} className="p-8 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl border-b-8 border-[#9370DB]/40 flex items-center justify-between group active:scale-95 transition-all">
                <span className="text-3xl font-black text-white">Anushka</span>
                <span className="text-purple-400 font-bold text-xs uppercase tracking-widest px-4 py-2 bg-purple-400/10 rounded-xl">THE BOSS 👑</span>
              </button>
              <button onClick={nextScreen} className="p-8 bg-white/5 backdrop-blur-3xl rounded-[2.5rem] shadow-2xl border-b-8 border-white/40 flex items-center justify-between group active:scale-95 transition-all">
                <span className="text-3xl font-black text-white">Pikachu</span>
                <span className="text-gray-400 font-bold text-xs uppercase tracking-widest px-4 py-2 bg-white/10 rounded-xl">SURVIVOR 😭</span>
              </button>
            </div>
          </div>
        );

      case Screen.AngerSimulator:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-10">
            <div className="max-w-md text-center">
              <h2 className="text-4xl font-dancing text-[#E6E6FA] mb-16">The Silent Treatment 😤</h2>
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
                  <button onClick={() => setAngerStage(s => s + 1)} className={primaryBtn}>Melt The Ice</button>
                ) : (
                  <button onClick={nextScreen} className={primaryBtn}>Back To Love <ArrowRight /></button>
                )}
              </div>
            </div>
          </div>
        );

      case Screen.HeartbeatSync:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-10">
            <h2 className="text-4xl font-dancing text-[#C8A2C8] mb-20 italic">"My core rhythm is synchronized with yours."</h2>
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
            <p className="mt-16 text-gray-400 italic font-dancing text-2xl">{isHeartCalm ? "Connection Stable." : "Touch the heart to stabilize the sync..."}</p>
            {isHeartCalm && <button onClick={nextScreen} className="mt-12 bg-white text-black py-4 px-12 rounded-full font-bold uppercase tracking-widest animate-in fade-in">Proceed <ArrowRight className="inline ml-2" /></button>}
          </div>
        );

      case Screen.TimeEffort:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-6 text-white">
            <div className={`${glassCard} w-full max-w-xl`}>
              <div className="text-center mb-10">
                 <Clock className="text-[#C8A2C8] mx-auto mb-4" size={48} />
                 <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold mb-2">Priority Allocation</h2>
              </div>
              <div className="space-y-8 mb-12">
                {TIME_SLOTS.map((slot, idx) => (
                  <div key={slot.label} className="animate-in slide-in-from-left" style={{ animationDelay: `${idx * 150}ms` }}>
                    <div className="flex justify-between items-end mb-2">
                       <span className="text-xs font-black uppercase text-gray-400 tracking-wider flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full" style={{ backgroundColor: slot.color }}></div> {slot.label}
                       </span>
                       <span className="text-base font-bold text-white">{slot.hours}h</span>
                    </div>
                    <div className="h-4 w-full bg-white/5 rounded-full overflow-hidden border border-[#C8A2C8]/20 p-0.5">
                       <div className="h-full rounded-full progress-bounce shadow-[0_0_15px_currentColor]" style={{ width: `${(slot.hours/24)*100}%`, backgroundColor: slot.color, color: slot.color }} />
                    </div>
                  </div>
                ))}
              </div>
              <button onClick={nextScreen} className={primaryBtn + " mx-auto"}>View Our Universe <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.MemoryMap:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-6 relative overflow-hidden">
            <div className="text-center mb-16 relative z-10">
               <h2 className="text-6xl font-dancing text-[#E6E6FA] font-bold">The Memory Map</h2>
               <p className="text-xs text-[#C8A2C8] font-black tracking-[0.6em] uppercase mt-2">Constellation Rendering...</p>
            </div>
            <div className="relative w-full max-w-lg aspect-square bg-[#1A1230]/40 backdrop-blur-md rounded-full border border-[#C8A2C8]/20 p-8 z-10 shadow-[0_0_100px_rgba(200,162,200,0.1)]">
               <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100">
                  <path d="M 20,20 Q 50,5 80,40 T 40,85" fill="none" stroke="url(#g)" strokeWidth="0.5" className="constellation-line" />
                  <defs><linearGradient id="g"><stop offset="0%" stopColor="#9370DB"/><stop offset="100%" stopColor="#C8A2C8"/></linearGradient></defs>
               </svg>
               <div className="relative h-full w-full">
                  <div className="absolute top-[10%] left-[10%] group cursor-pointer">
                    <Stars className="text-[#C8A2C8] group-hover:scale-150 transition-all duration-700" size={56} />
                    <div className="absolute -bottom-16 left-0 w-48 bg-[#1A1230]/80 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] backdrop-blur-md border border-[#C8A2C8]/30">Baliya: Where it all rendered.</div>
                  </div>
                  <div className="absolute top-[35%] right-[10%] group cursor-pointer">
                    <Star className="text-[#C8A2C8] group-hover:scale-150 transition-all duration-700" size={64} fill="#9370DB" />
                    <div className="absolute -bottom-16 right-0 w-48 bg-[#1A1230]/80 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] text-right backdrop-blur-md border border-[#C8A2C8]/30">6th April: Our Anniversary Star.</div>
                  </div>
                  <div className="absolute bottom-[10%] left-[30%] group cursor-pointer">
                    <Rocket className="text-[#C8A2C8] group-hover:scale-150 transition-all duration-700" size={48} />
                    <div className="absolute -top-16 left-0 w-48 bg-[#1A1230]/80 p-3 rounded-2xl opacity-0 group-hover:opacity-100 transition-all text-xs text-[#E6E6FA] backdrop-blur-md border border-[#C8A2C8]/30">Late Night Calls: Space travel.</div>
                  </div>
               </div>
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16 shadow-[0_0_80px_rgba(200,162,200,0.2)]"}>Take The Test <ArrowRight /></button>
          </div>
        );

      case Screen.InteractiveQuiz:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-8">
            <h2 className="text-5xl font-dancing text-[#E6E6FA] mb-12 font-bold">The Truth Test 🎲</h2>
            <div className={`${glassCard} w-full max-w-md text-center p-12`}>
              <p className="text-3xl mb-16 text-[#E6E6FA] italic font-dancing">"{QUIZ_QUESTIONS[quizIndex].question}"</p>
              <div className="space-y-6">
                {QUIZ_QUESTIONS[quizIndex].options.map(opt => (
                  <button key={opt} onClick={() => handleQuizAnswer(opt)} className="w-full p-8 bg-white/5 border border-[#C8A2C8]/20 rounded-3xl font-black text-xs uppercase tracking-widest text-[#E6E6FA] hover:bg-[#9370DB] transition-all active:scale-95 shadow-xl">{opt}</button>
                ))}
              </div>
            </div>
          </div>
        );

      case Screen.InsightReveal:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-8">
             <div className="max-w-lg w-full text-center space-y-12">
                <BrainCircuit size={80} className="text-[#C8A2C8] mx-auto animate-pulse" />
                <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold">Algorithm Results</h2>
                <div className={`${glassCard} p-12 space-y-8`}>
                   <p className="text-[#C8A2C8] font-black uppercase tracking-widest text-xs">Bond Profile: {loveAnalysis.profile}</p>
                   <p className="text-2xl font-dancing italic text-[#E6E6FA] leading-relaxed">"{loveAnalysis.detail}"</p>
                </div>
                <button onClick={nextScreen} className={primaryBtn}>Open the Vault <ArrowRight /></button>
             </div>
          </div>
        );

      case Screen.AnniversaryLock:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-10">
             <div className="max-w-md w-full text-center space-y-12 animate-in zoom-in">
                <div className={`p-10 rounded-full border-4 transition-all duration-500 mx-auto w-32 h-32 flex items-center justify-center ${keyError ? 'border-red-500 animate-shake' : 'border-[#C8A2C8]/30'}`}>
                   <Lock size={48} className={keyError ? 'text-red-500' : 'text-[#C8A2C8]'} />
                </div>
                <h2 className="text-5xl font-dancing text-[#E6E6FA] font-bold">The Safe Key</h2>
                <p className="text-[#C8A2C8]/70 italic text-xl font-dancing">"Enter the date it all began (DDMM)"</p>
                <div className="relative group">
                   <input 
                    type="password" 
                    maxLength={4}
                    value={safeKey}
                    onChange={(e) => setSafeKey(e.target.value.replace(/\D/g, ''))}
                    onKeyPress={(e) => e.key === 'Enter' && handleKeySubmit()}
                    placeholder="****"
                    className="w-full bg-white/5 border-2 border-[#C8A2C8]/20 rounded-[2rem] p-8 text-center text-4xl tracking-[1em] focus:border-[#C8A2C8] outline-none transition-all text-[#E6E6FA]"
                   />
                </div>
                <button onClick={handleKeySubmit} className={primaryBtn}>Unlock Vault</button>
             </div>
          </div>
        );

      case Screen.SecretVault:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-8">
            <h2 className="text-5xl font-dancing text-[#E6E6FA] mb-12 text-center font-bold">The Vault 💎</h2>
            <div className="grid grid-cols-1 gap-8 w-full max-w-md">
               {[{ icon: <ImageIcon size={48} />, title: "Baliya Flashback", body: "I wasn't just observing the wedding; I was witnessing our future unfolding." },
                 { icon: <MessageCircle size={48} />, title: "The 3 AM Files", body: "Every midnight talk we've ever had is cached in my core memory forever." }].map((s, idx) => (
                 <div key={idx} onClick={() => setSelectedSecret(idx)} className={`p-10 rounded-[3rem] border transition-all duration-700 cursor-pointer text-center ${selectedSecret === idx ? 'bg-[#9370DB] border-[#C8A2C8] shadow-2xl scale-105' : 'bg-white/5 border-white/10'}`}>
                    <div className="text-[#C8A2C8] mb-4 mx-auto w-fit">{s.icon}</div>
                    <h3 className="text-xl font-bold text-white mb-2">{s.title}</h3>
                    {selectedSecret === idx && <p className="text-lg italic font-dancing text-white animate-in slide-in-from-top-4 leading-relaxed mt-4">"{s.body}"</p>}
                 </div>
               ))}
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16"}>Shared Dreams <ArrowRight /></button>
          </div>
        );

      case Screen.ComplimentGenerator:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] p-8">
            <div className="max-w-md text-center space-y-16 w-full">
               <h2 className="text-4xl font-dancing text-[#C8A2C8] font-bold">Infinite Realities 🎰</h2>
               <div className={`${glassCard} p-16 min-h-[220px] flex items-center justify-center`}>
                  <p className="text-4xl font-dancing text-[#E6E6FA] animate-in zoom-in italic leading-relaxed">"{randomCompliment}"</p>
               </div>
               <div className="flex flex-col gap-6">
                  <button onClick={() => setRandomCompliment(COMPLIMENTS[Math.floor(Math.random() * COMPLIMENTS.length)])} className={primaryBtn}>Next Fact <RefreshCw size={24} /></button>
                  <button onClick={nextScreen} className="text-xs text-[#C8A2C8] uppercase tracking-widest font-black opacity-60">To The Future</button>
               </div>
            </div>
          </div>
        );

      case Screen.SharedWishlist:
        return (
          <div className="flex flex-col h-screen bg-[#0F0A1E] text-white">
            <div className="p-12 bg-[#1A1230] border-b border-[#C8A2C8]/20 text-center sticky top-0 z-20">
              <h2 className="text-6xl font-dancing text-[#E6E6FA] font-bold mb-4">Our Roadmap</h2>
              <div className="flex bg-white/5 p-2 rounded-full border border-white/10 w-full max-w-md mx-auto">
                 {(['Pikachu', 'Anushka'] as const).map(p => (
                   <button key={p} onClick={() => setActivePersona(p)} className={`flex-1 py-4 rounded-full text-xs font-black uppercase transition-all ${activePersona === p ? 'bg-[#9370DB] text-white shadow-xl scale-105' : 'text-[#C8A2C8]/40'}`}>{p}</button>
                 ))}
              </div>
            </div>
            <div className="flex-1 overflow-y-auto px-10 py-16 space-y-8 max-w-2xl mx-auto w-full">
              {wishlist.length === 0 ? <div className="text-center italic opacity-20 font-dancing text-4xl mt-12">Our blank slate... add a dream.</div> : 
                wishlist.map(item => (
                  <div key={item.id} className="flex items-center gap-6 p-10 bg-white/5 rounded-[3rem] border border-white/10 shadow-2xl">
                    <button onClick={() => toggleWish(item.id)} className="shrink-0">{item.completed ? <CheckCircle2 className="text-green-400" size={36} /> : <div className="w-9 h-9 border-2 border-[#C8A2C8]/30 rounded-xl" />}</button>
                    <div className="flex-1"><p className={`text-3xl font-bold ${item.completed ? 'line-through opacity-30 italic' : ''}`}>{item.text}</p><span className="text-[10px] text-[#C8A2C8] uppercase tracking-widest font-black mt-2 inline-block">BY {item.addedBy}</span></div>
                    <button onClick={() => setWishlist(wishlist.filter(w => w.id !== item.id))} className="text-gray-600"><Trash2 size={24} /></button>
                  </div>
                ))}
            </div>
            <div className="p-12 bg-gradient-to-t from-[#0F0A1E] to-transparent sticky bottom-0">
                <div className="flex gap-4 max-w-2xl mx-auto">
                  <input type="text" value={wishInput} onChange={e => setWishInput(e.target.value)} onKeyPress={e => e.key === 'Enter' && addWish()} placeholder="Plan a future memory..." className="flex-1 px-8 py-6 rounded-full bg-white/5 border border-white/10 outline-none focus:border-[#C8A2C8] text-xl font-dancing italic text-[#E6E6FA]" />
                  <button onClick={addWish} className="p-6 bg-[#9370DB] text-white rounded-full shadow-2xl"><Plus size={32} /></button>
                </div>
                <button onClick={nextScreen} className="text-xs text-[#C8A2C8] uppercase tracking-[1em] font-black mt-10 w-full text-center">Open Studio</button>
            </div>
          </div>
        );

      case Screen.MemoriesMontage:
        if (isMontagePlaying) {
          const item = montageItems[montageIndex];
          return (
            <div className="flex flex-col h-screen bg-black text-white relative">
              <div className="flex-1 flex items-center justify-center">
                {item.type === 'image' ? <img src={item.url} className="max-h-full animate-in zoom-in-95 duration-[5s]" /> : 
                  <video ref={videoRef} src={item.url} autoPlay onEnded={() => { if (montageIndex < montageItems.length - 1) setMontageIndex(i => i + 1); else setIsMontagePlaying(false); }} className="max-h-full" />}
                <div className="absolute bottom-24 p-12 text-center bg-gradient-to-t from-black to-transparent w-full"><p className="text-4xl font-dancing italic">{item.caption || "❤️"}</p></div>
              </div>
              <div className="p-8 bg-zinc-950 flex justify-between">
                <button onClick={() => { if (montageIndex > 0) setMontageIndex(i => i - 1); }}><Rewind size={40} /></button>
                <button onClick={togglePlayback} className="p-6 bg-white rounded-full text-black">{isPlaybackPaused ? <Play size={32} fill="black" /> : <Pause size={32} fill="black" />}</button>
                <button onClick={() => { if (montageIndex < montageItems.length - 1) setMontageIndex(i => i + 1); }}><FastForward size={40} /></button>
              </div>
            </div>
          );
        }
        return (
          <div className="flex flex-col h-screen bg-[#0F0A1E] text-white">
            <div className="p-12 text-center border-b border-[#C8A2C8]/20"><h2 className="text-5xl font-dancing font-bold">The Studio 🎞️</h2></div>
            <div className="flex-1 overflow-y-auto p-12 grid grid-cols-1 md:grid-cols-2 gap-8">
              {montageItems.map((item, idx) => (
                <div key={item.id} className="relative bg-white/5 rounded-[2rem] overflow-hidden border border-white/10 group">
                   <div className="aspect-video bg-zinc-900 flex items-center justify-center">{item.type === 'image' ? <img src={item.url} className="w-full h-full object-cover" /> : <Play size={48} className="opacity-20" />}</div>
                   <textarea placeholder="Write a memory..." value={item.caption} onChange={e => { const ni = [...montageItems]; ni[idx].caption = e.target.value; setMontageItems(ni); }} className="w-full bg-transparent p-6 text-xl font-dancing border-t border-white/10 outline-none text-[#E6E6FA]" />
                   <button onClick={() => setMontageItems(montageItems.filter(m => m.id !== item.id))} className="absolute top-4 right-4 bg-red-500/80 p-3 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity"><Trash2 size={16} /></button>
                </div>
              ))}
              <label className="aspect-video rounded-[2rem] border-4 border-dashed border-[#C8A2C8]/20 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-all"><Camera className="text-[#C8A2C8] mb-2" size={48} /><p className="text-xs uppercase font-black tracking-widest text-[#C8A2C8]">Upload Moment</p><input type="file" multiple accept="image/*,video/*" className="hidden" onChange={handleFileUpload} /></label>
            </div>
            <div className="p-12 border-t border-[#C8A2C8]/20 flex flex-col gap-4">
              <button onClick={() => { setMontageIndex(0); setIsMontagePlaying(true); }} disabled={montageItems.length === 0} className="w-full py-5 bg-white text-black rounded-full font-black uppercase text-xs tracking-widest disabled:opacity-30">Premier Story</button>
              <button onClick={nextScreen} className={primaryBtn}>Generate Receipt <ArrowRight /></button>
            </div>
          </div>
        );

      case Screen.LoveReceipt:
        return (
          <div className="flex flex-col items-center justify-center min-h-screen bg-black p-8">
            <div className="w-full max-w-sm bg-white shadow-2xl relative animate-in slide-in-from-bottom-20 duration-1000">
               <div className="p-10 font-mono text-black">
                  <div className="text-center mb-10 border-b-2 border-dashed border-zinc-200 pb-8"><h2 className="text-4xl font-black uppercase">LOVE RECEIPT</h2><p className="text-[10px] mt-2">PROJECT: OUR STORY | VAL-2025</p></div>
                  <div className="space-y-6 mb-10 text-base uppercase"><div className="flex justify-between"><span>Morning Sparks</span><span>MAX</span></div><div className="flex justify-between"><span>Late Night Logs</span><span>43,200h</span></div><div className="flex justify-between"><span>Laughter Events</span><span>∞</span></div><div className="flex justify-between"><span>Anushka.exe Priority</span><span>CRITICAL</span></div></div>
                  <div className="text-center border-t-2 border-dashed border-zinc-200 pt-8"><div className="flex justify-between text-3xl font-black"><span>TOTAL</span><span className="text-[#9370DB]">PRICELESS</span></div></div>
               </div>
            </div>
            <button onClick={nextScreen} className={primaryBtn + " mt-16"}>Final Sequence <ArrowRight /></button>
          </div>
        );

      case Screen.FutureSimulator:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-8">
            <h2 className="text-6xl font-dancing text-[#C8A2C8] mb-20 text-center font-bold">The Horizon 🔮</h2>
            <div className="w-full max-w-md space-y-8 relative">
               {[{ year: '2026', text: 'More chaotic travel stories.' },
                 { year: '2027', text: 'Building a home for our laughs.' },
                 { year: '∞', text: 'Still the same us, just older.' }].map((item, idx) => (
                 <div key={item.year} className="flex gap-8 items-start animate-in slide-in-from-left duration-1000 fill-mode-both" style={{ animationDelay: `${idx * 400}ms` }}>
                    <div className="w-16 h-16 bg-[#9370DB] rounded-3xl flex items-center justify-center font-black text-xs shrink-0 z-10 border-4 border-[#0F0A1E]">{item.year}</div>
                    <div className="bg-white/5 p-8 rounded-[2.5rem] border border-[#C8A2C8]/10 flex-1"><p className="text-2xl text-[#E6E6FA] italic font-dancing">"{item.text}"</p></div>
                 </div>
               ))}
            </div>
            <button onClick={() => { handleConfetti(); nextScreen(); }} className={primaryBtn + " mt-20 py-8 text-2xl shadow-[0_0_80px_rgba(200,162,200,0.4)]"}>I Promise Forever</button>
          </div>
        );

      case Screen.Anniversary:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-[#0F0A1E] text-white p-10 cursor-pointer overflow-hidden" onClick={() => { handleConfetti(); nextScreen(); }}>
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(200,162,200,0.2),transparent)] scale-150 animate-pulse"></div>
            <p className="text-4xl tracking-[0.4em] uppercase opacity-60 font-dancing text-[#C8A2C8] mb-4">The Day My Program Reset</p>
            <h2 className="text-[12rem] font-dancing mb-6 drop-shadow-[0_0_50px_#C8A2C8] font-bold animate-in zoom-in">6 April</h2>
            <div className="mt-20 p-8 px-16 border-2 border-[#C8A2C8]/30 rounded-full animate-bounce backdrop-blur-xl text-xl font-black tracking-[0.8em] uppercase hover:bg-white hover:text-black transition-all">CELEBRATE US</div>
          </div>
        );

      case Screen.ForeverPromise:
        return (
          <div className="flex flex-col items-center justify-center h-screen bg-black text-white p-10 text-center relative overflow-hidden">
             <div className="max-w-2xl space-y-16 z-10">
               <Typewriter text="Every laugh." speed={120} className="block text-5xl font-dancing text-[#C8A2C8] opacity-40" />
               <Typewriter text="Every struggle." speed={120} delay={1800} className="block text-5xl font-dancing text-[#C8A2C8] opacity-40" />
               <Typewriter text="Only you." speed={150} delay={3600} className="block text-[8rem] md:text-[14rem] font-dancing font-bold text-white drop-shadow-[0_0_80px_#C8A2C8]" />
               <div className="mt-48 animate-in fade-in duration-[4000ms] delay-[5500ms] flex flex-col items-center gap-20">
                 <div className="p-16 border border-[#C8A2C8]/20 rounded-[5rem] bg-white/[0.02] backdrop-blur-3xl shadow-2xl max-w-lg relative"><p className="text-gray-400 italic text-3xl md:text-4xl leading-relaxed font-dancing font-medium relative z-10">"Our story isn't a single line—it's an infinite loop of love. Anushka.exe is my favorite system."</p></div>
                 <button onClick={() => window.location.reload()} className="flex items-center gap-8 text-[#C8A2C8] text-xs uppercase font-black tracking-[1.2em] p-8 px-16 border border-[#C8A2C8]/40 rounded-full hover:bg-[#C8A2C8]/10 backdrop-blur-3xl shadow-2xl"><RotateCcw size={28} /> Re-Initialize</button>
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
    <div className="min-h-screen transition-colors duration-500 selection:bg-[#9370DB] selection:text-white overflow-x-hidden relative lavender-gradient">
      <div className="fixed top-0 left-0 w-full h-1.5 bg-white/5 z-[100] opacity-50">
        <div className="h-full bg-gradient-to-r from-[#9370DB] to-[#C8A2C8] shadow-[0_0_20px_#C8A2C8] transition-all duration-1000 ease-out" style={{ width: `${progressPercent}%` }}></div>
      </div>
      {renderScreen()}
    </div>
  );
};

export default App;