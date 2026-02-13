export enum Screen {
  Loading = 'LOADING',
  NamePersonalization = 'NAME_PERSONALIZATION',
  HowWeMet = 'HOW_WE_MET',
  FirstImpression = 'FIRST_IMPRESSION',
  CompatibilityCompiler = 'COMPATIBILITY_COMPILER',
  WhenSheProposed = 'WHEN_SHE_PROPOSED',
  FirstFight = 'FIRST_FIGHT',
  AngerSimulator = 'ANGER_SIMULATOR',
  HeartbeatSync = 'HEARTBEAT_SYNC',
  TimeEffort = 'TIME_EFFORT',
  MemoryMap = 'MEMORY_MAP',
  InteractiveQuiz = 'INTERACTIVE_QUIZ',
  InsightReveal = 'INSIGHT_REVEAL',
  AILoveLetter = 'AI_LOVE_LETTER',
  AnniversaryLock = 'ANNIVERSARY_LOCK',
  SecretVault = 'SECRET_VAULT',
  VoiceCapsule = 'VOICE_CAPSULE',
  ComplimentGenerator = 'COMPLIMENT_GENERATOR',
  SharedWishlist = 'SHARED_WISHLIST',
  MemoriesMontage = 'MEMORIES_MONTAGE',
  LoveReceipt = 'LOVE_RECEIPT',
  FutureSimulator = 'FUTURE_SIMULATOR',
  Anniversary = 'ANNIVERSARY',
  ForeverPromise = 'FOREVER_PROMISE'
}

export interface Memory {
  id: string;
  title: string;
  emoji: string;
  text: string;
}

export interface QuizQuestion {
  question: string;
  options: string[];
}

export interface MontageItem {
  id: string;
  url: string;
  type: 'image' | 'video';
  caption: string;
  order: number;
}

export interface WishlistItem {
  id: string;
  text: string;
  addedBy: 'Anushka' | 'Pikachu';
  completed: boolean;
}

export interface MusicTrack {
  id: string;
  name: string;
  artist: string;
  url?: string;
}

export type WishlistFilter = 'all' | 'anushka' | 'pikachu' | 'completed';