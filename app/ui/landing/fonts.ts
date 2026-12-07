import { Cormorant_Garamond, Josefin_Sans } from 'next/font/google';

// The landing's own type, shared with the account pages (AuthShell). Own variables: /concept remaps --font-cormorant to its editorial serif.
const display = Cormorant_Garamond({ weight: ['400', '500', '600'], style: ['normal', 'italic'], subsets: ['latin'], display: 'swap', variable: '--lc-display' });
const sans = Josefin_Sans({ weight: ['300', '400', '600'], subsets: ['latin'], display: 'swap', variable: '--lc-sans' });

export const LANDING_FONTS = `${display.variable} ${sans.variable}`;
