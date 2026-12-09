// Extend this map with the intermediate steps when their designs are ready.
export const screens = {
  home: { title: 'Home' },
  confirmation: { title: 'Confirmation' },
} as const;
export type Screen = keyof typeof screens;
export function screenFromHash(): Screen { return location.hash === '#confirmation' ? 'confirmation' : 'home'; }
export type Navigation = (screen: Screen) => void;
export type Notify = (message: string) => void;
