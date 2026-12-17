import type { Metadata } from 'next';
import '@fontsource-variable/manrope';
import '@fontsource-variable/space-grotesk';
import 'lenis/dist/lenis.css';
import './globals.css';
import SmoothScroll from '@/components/SmoothScroll';

export const metadata: Metadata = {
  title: 'Goru Sanjay — Software Engineering & Applied AI',
  description: 'Goru Sanjay’s portfolio: software engineering, computational and data science, and applied AI. Explore selected projects on GitHub.',
  metadataBase: new URL('https://gs-professional.github.io'),
  openGraph: {
    title: 'Goru Sanjay — Software Engineering & Applied AI',
    description: 'Building thoughtful software and exploring intelligent systems.',
    type: 'website',
    images: ['/sequence/avatar-greet.webp'],
  },
  icons: { icon: '/icon.png' },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><SmoothScroll/>{children}</body></html>;
}
