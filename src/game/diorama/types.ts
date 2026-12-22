export type Mood = "Inspired" | "Anxious" | "BurnedOut" | "Content" | "Heartbroken";
export type RatingD = "safe" | "romance" | "adult";
export type Fx = Record<string, number>;
export const CAMERAS = ["wide", "two-shot", "close", "profile", "orbit"] as const;
export const LIGHTS = ["dawn", "noon", "golden", "neon", "midnight"] as const;
export const EXPRESSIONS = ["neutral", "smile", "shy", "sad", "angry", "tired", "inlove", "surprised"] as const;
export const ANIMATIONS = ["idle", "talk", "walk", "sit", "phone", "workout", "dance", "happy", "sad", "photo"] as const;

export interface StageMeta {
  scene: "home" | "office" | "cafe" | "gym" | "bar" | "city";
  camera: typeof CAMERAS[number]; light: typeof LIGHTS[number];
  expression: typeof EXPRESSIONS[number]; animation: typeof ANIMATIONS[number];
  npc?: string; hour: number;
}

export interface ChoiceD {
  t: string; out: string; fx: Fx;
  rel?: [string, number]; memory?: [string, string, string];
  delayed?: { inTurns: number; text: string; fx: Fx };
  flag?: string; fadeToBlack?: boolean; lockMood?: Mood[];
  risk?: { p: number; text: string; fx: Fx; flag?: string };
}

export interface StoryletD {
  id: string; title: string; body: string; stage: StageMeta;
  minTurn?: number; maxTurn?: number; once?: boolean; cooldown?: number;
  weight?: number; milestone?: boolean; adult?: boolean; romance?: boolean;
  item?: string; memoryTag?: string; platform?: boolean; dirty?: boolean;
  minRel?: [string, number]; foreshadow?: string[];
  choices: ChoiceD[];
}

export interface NpcD {
  id: string; name: string; role: string; age: number; female: boolean;
  personality: "dịu dàng" | "táo bạo" | "ngại ngùng" | "hài hước" | "lạnh lùng";
  rel: number; trust: number; attraction: number;
  memories: { tag: string; text: string; turn: number }[];
  blocked?: boolean; boundary?: boolean;
  account: string; followers: number;
}

export interface PlatformState {
  joined: boolean; followers: number; views: number; revenue: number;
  posts: number; price: number; anonymous?: boolean; geoBlock?: boolean; watermark?: boolean;
}

export interface DioramaState {
  v: 1; seed: number; name: string; turn: number; // 0..40, turn 0 = Q1/2026, 22 tuổi
  money: number; career: number; room: 0 | 1 | 2; items: string[];
  stats: { health: number; energy: number; stress: number; happiness: number; reputation: number; cleanliness: number };
  npcs: NpcD[]; seen: Record<string, number>; flags: string[];
  pending: { at: number; text: string; fx: Fx }[];
  log: { turn: number; text: string; kind: string }[];
  rating: RatingD; adultConfirmed: boolean; dialogue: "off" | "romance" | "adult";
  platforms: Record<string, PlatformState>;
  inbox: { id: string; npc: string; text: string; turn: number; answered?: string }[];
  snapshots: { id: string; turn: number; age: number; event: string; mood: Mood }[];
  finished: boolean;
}
