/** Short CC0 field-recorded Foley, bundled locally. See public/sounds/credits.json. */
export const COURT_SOUND_ASSETS = {
  bounce: { path: "/sounds/bounce.wav", duration: .36 },
  squeak: { path: "/sounds/squeak.wav", duration: .4 },
  swish: { path: "/sounds/swish.wav", duration: .58 },
  marker: { path: "/sounds/marker.wav", duration: .36 },
} as const;
export type CourtSound = keyof typeof COURT_SOUND_ASSETS;
