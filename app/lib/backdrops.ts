/*
  Settings: a location behind a character's portrait on their sheet, chosen
  per character (characters.backdrop; null is "None", the plain backing).
  Shown only behind the cut-out figures (photos fill their frame). The art
  is graded through the current theme (app/ui/characters/SettingBackdrop.tsx),
  so any setting sits in any scene. `dim` evens out the art: bright, foggy
  pictures go darker so every setting lands at the same depth.
  Tried out in /lab/backdrops.
*/
export const BACKDROPS = [
  { key: 'haven', name: 'Haven', src: '/art/sheet-study.webp', position: 'center 60%', dim: 0.5 },
  { key: 'alley', name: 'Back alley', src: '/locations/location-1.webp', position: 'center 55%', dim: 0.55 },
  { key: 'downtown', name: 'Downtown', src: '/art/city-night.webp', position: 'center 60%', dim: 0.45 },
  { key: 'rooftops', name: 'Rooftops', src: '/locations/location-53.webp', position: 'center 40%', dim: 0.32 },
  { key: 'harbour', name: 'Harbour', src: '/locations/location-3.webp', position: 'center 55%', dim: 0.45 },
  { key: 'estate', name: 'Estate', src: '/acts/clash.webp', position: 'center 55%', dim: 0.5 },
  { key: 'woods', name: 'The woods', src: '/art/ww-forest.webp', position: 'center 45%', dim: 0.3 },
  { key: 'safehouse', name: 'Safehouse', src: '/art/htr-den.webp', position: 'center 40%', dim: 0.55 },
] as const;

export type Backdrop = (typeof BACKDROPS)[number];
export type BackdropKey = Backdrop['key'];

export function backdropOf(key: string | null | undefined): Backdrop | null {
  return BACKDROPS.find((b) => b.key === key) ?? null;
}

// The cut-out figures (transparent, full height): the only portraits a setting shows behind.
export function isCutout(src: string | null | undefined) {
  return Boolean(src && ['/art/vault/', '/art/cover-', '/figures/'].some((dir) => src.startsWith(dir)));
}
