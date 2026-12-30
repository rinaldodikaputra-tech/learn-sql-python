// The light outside follows the laptop's clock.
import { useEffect, useState } from 'react';

export type Light = 'morning' | 'noon' | 'dusk' | 'night';
export const LIGHTS: Light[] = ['morning', 'noon', 'dusk', 'night'];
export function lightAt(hour: number): Light {
  return hour >= 5 && hour < 11 ? 'morning' : hour >= 11 && hour < 16 ? 'noon' : hour >= 16 && hour < 19 ? 'dusk' : 'night';
}
export const greeting = (hour: number) => (hour >= 4 && hour < 11 ? 'Good morning' : hour >= 11 && hour < 18 ? 'Good afternoon' : 'Good evening');

/** The time now, checked every 15 seconds. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => { const t = setInterval(() => setNow(new Date()), 15_000); return () => clearInterval(t); }, []);
  return now;
}
