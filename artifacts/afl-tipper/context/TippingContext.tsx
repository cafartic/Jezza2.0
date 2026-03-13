import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export type Tip = {
  matchId: string;
  round: string;
  homeTeam: string;
  awayTeam: string;
  tippedTeam: string;
  isCorrect?: boolean;
  matchCompleted: boolean;
  dateTime: string;
};

type TippingContextType = {
  tips: Record<string, Tip>;
  setTip: (matchId: string, tip: Tip) => void;
  removeTip: (matchId: string) => void;
  getTip: (matchId: string) => Tip | undefined;
  stats: {
    total: number;
    correct: number;
    incorrect: number;
    pending: number;
    accuracy: number;
  };
};

const TippingContext = createContext<TippingContextType | null>(null);

const STORAGE_KEY = "@afl_tipper_tips";

export function TippingProvider({ children }: { children: ReactNode }) {
  const [tips, setTips] = useState<Record<string, Tip>>({});

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((data) => {
      if (data) {
        setTips(JSON.parse(data));
      }
    });
  }, []);

  const persistTips = async (newTips: Record<string, Tip>) => {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTips));
  };

  const setTip = (matchId: string, tip: Tip) => {
    const updated = { ...tips, [matchId]: tip };
    setTips(updated);
    persistTips(updated);
  };

  const removeTip = (matchId: string) => {
    const updated = { ...tips };
    delete updated[matchId];
    setTips(updated);
    persistTips(updated);
  };

  const getTip = (matchId: string) => tips[matchId];

  const tipsArray = Object.values(tips);
  const completed = tipsArray.filter((t) => t.matchCompleted);
  const correct = completed.filter((t) => t.isCorrect === true).length;
  const incorrect = completed.filter((t) => t.isCorrect === false).length;
  const pending = tipsArray.filter((t) => !t.matchCompleted).length;
  const accuracy = completed.length > 0 ? Math.round((correct / completed.length) * 100) : 0;

  const stats = {
    total: tipsArray.length,
    correct,
    incorrect,
    pending,
    accuracy,
  };

  return (
    <TippingContext.Provider value={{ tips, setTip, removeTip, getTip, stats }}>
      {children}
    </TippingContext.Provider>
  );
}

export function useTipping() {
  const ctx = useContext(TippingContext);
  if (!ctx) throw new Error("useTipping must be used within TippingProvider");
  return ctx;
}
