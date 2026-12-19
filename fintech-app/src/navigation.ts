// Screens in flow order. Add each new convert step between home and confirmation.
export const screens = {
  home: { title: 'Home' },
  convert: { title: 'Convert' },
  confirmation: { title: 'Confirmation' },
} as const;
export type Screen = keyof typeof screens;
export function screenFromHash(): Screen { const key = location.hash.slice(1); return key in screens ? key as Screen : 'home'; }
export type Navigation = (screen: Screen) => void;
export type Notify = (message: string) => void;
