import { useEffect, useState } from "react";

export type Workout = {
  id: string;
  exercise: string;
  category: string;
  sets: number;
  reps: number;
  weight: number;
  duration: number;
  calories: number;
  date: string;
};

export type Meal = {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  date: string;
};

export type Measurement = {
  id: string;
  date: string;
  weight: number;
  chest: number;
  waist: number;
  hips: number;
  biceps: number;
  thighs: number;
  bodyFat: number;
};

export type Goal = {
  id: string;
  title: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
};

export type WaterLog = { date: string; ml: number };

export type Profile = {
  name: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  goal: string;
};

export type AppData = {
  workouts: Workout[];
  meals: Meal[];
  measurements: Measurement[];
  goals: Goal[];
  water: WaterLog[];
  profile: Profile;
  theme: "dark" | "light";
};

const DEFAULT: AppData = {
  workouts: [],
  meals: [],
  measurements: [],
  goals: [],
  water: [],
  profile: {
    name: "Athlete",
    age: 25,
    gender: "Male",
    height: 175,
    weight: 75,
    goal: "Muscle Gain",
  },
  theme: "dark",
};

const KEY = "ironpeak-data-v1";

function load(): AppData {
  if (typeof window === "undefined") return DEFAULT;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return DEFAULT;
    return { ...DEFAULT, ...JSON.parse(raw) };
  } catch {
    return DEFAULT;
  }
}

let memory: AppData | null = null;
const listeners = new Set<() => void>();

function getData(): AppData {
  if (memory === null) memory = load();
  return memory;
}

function setData(updater: (d: AppData) => AppData) {
  memory = updater(getData());
  if (typeof window !== "undefined") {
    localStorage.setItem(KEY, JSON.stringify(memory));
  }
  listeners.forEach((l) => l());
}

export function useStore() {
  const [, setTick] = useState(0);
  useEffect(() => {
    const l = () => setTick((t) => t + 1);
    listeners.add(l);
    return () => {
      listeners.delete(l);
    };
  }, []);
  return {
    data: getData(),
    update: setData,
  };
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const today = () => new Date().toISOString().slice(0, 10);
