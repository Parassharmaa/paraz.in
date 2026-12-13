"use client";
import {
  createContext,
  type ReactNode,
  useContext,
  useMemo,
  useState,
} from "react";
import type { Item } from "./catalog";
import type { Story } from "./editions";

function useStops() {
  const [book, setBook] = useState<Story>(null);
  const [paper, setPaper] = useState(0);
  const [role, setRole] = useState(0);
  const [item, setItem] = useState<Item>("arm");
  const [paused, setPaused] = useState(false);
  const [flipped, setFlipped] = useState(false);
  return useMemo(
    () => ({
      book,
      setBook,
      paper,
      setPaper,
      role,
      setRole,
      item,
      setItem,
      paused,
      setPaused,
      flipped,
      setFlipped,
    }),
    [book, paper, role, item, paused, flipped],
  );
}
const Context = createContext<ReturnType<typeof useStops>>(null);
export function Tour({ children }: { children: ReactNode }) {
  const stops = useStops();
  return <Context value={stops}>{children}</Context>;
}
export const useTour = () => useContext(Context);
