import { Outfit } from 'next/font/google';

// the font of the Transparency Plus wordmark (as on transparency.plus),
// self-hosted by Next.js at build time
export const outfit = Outfit({
  subsets: ['latin'],
  weight: ['500', '600', '800'],
});
