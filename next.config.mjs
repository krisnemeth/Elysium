/** @type {import('next').NextConfig} */
const nextConfig = {
  // Development only: lets phones on the same Wi-Fi use the dev server at the Mac's address (testing on real devices, plans/mobile-testing.md).
  allowedDevOrigins: ['192.168.*.*', '10.*.*.*'],
  // Portrait uploads are capped at 2 MB, plus room for the form encoding.
  experimental: {
    serverActions: { bodySizeLimit: '2.2mb' },
  },
  // Elysium's generated figures live in the public Supabase Storage bucket "figures" (app/lib/portrait-figures.ts).
  async rewrites() {
    const supabase = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
    return supabase ? [{ source: '/figures/:file', destination: `${supabase}/storage/v1/object/public/figures/:file` }] : [];
  },
  // The old Vampire-only dashboard moved into the cross-game vault.
  async redirects() {
    return [
      { source: '/dashboard', destination: '/vault/vampire/characters', permanent: true },
      { source: '/dashboard/characters', destination: '/vault/vampire/characters', permanent: true },
      { source: '/dashboard/dice', destination: '/vault/vampire/dice', permanent: true },
      { source: '/dashboard/sheets/:path*', destination: '/vault/new', permanent: true },
      // A game opens on its Coterie, Pack or Cell; its own home page (app/vault/[game]/page.tsx) is kept, unlinked, for now.
      { source: '/vault/:game(vampire|werewolf|hunter)', destination: '/vault/:game/characters', permanent: false },
      // Loresheets, Friends and Settings are one page each, across all three games.
      { source: '/vault/:game(vampire|werewolf|hunter)/loresheets', destination: '/vault/loresheets?game=:game', permanent: false },
      { source: '/vault/:game(vampire|werewolf|hunter)/loresheets/:id', destination: '/vault/loresheets/:id', permanent: false },
      { source: '/vault/:game(vampire|werewolf|hunter)/settings', destination: '/vault/settings', permanent: false },
      { source: '/vault/:game(vampire|werewolf|hunter)/friends', destination: '/vault/friends', permanent: false },
      // The Vampire landing went when the cover became the landing; it opens on Vampire.
      { source: '/vampire', destination: '/?cover=vampire', permanent: true },
      // The landing concept is now the landing.
      { source: '/concept/landing/:path*', destination: '/', permanent: false },
    ];
  },
  turbopack: {
    rules: {
      '*.svg': {
        loaders: [
          {
            loader: '@svgr/webpack',
            options: {
              svgoConfig: {
                plugins: [
                  {
                    name: 'preset-default',
                    params: {
                      overrides: {
                        removeViewBox: false,
                        // Keep ids unique across inline SVGs (see scripts/svgo.config.mjs).
                        cleanupIds: false,
                      },
                    },
                  },
                ],
              },
            },
          },
        ],
        as: '*.js',
      },
    },
  },
};

export default nextConfig;
