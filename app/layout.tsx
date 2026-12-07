import type { Metadata } from 'next';
import localFont from 'next/font/local';
import './globals.css';

const playfair = localFont({ src: './fonts/playfair-display-latin.woff2', weight: '400 900', variable: '--font-playfair', display: 'swap' });
const jakarta = localFont({ src: './fonts/plus-jakarta-sans-latin.woff2', weight: '200 800', variable: '--font-jakarta', display: 'swap' });

export const metadata: Metadata = {
  title: { default: 'Raaji Ladies Fashion | Ladies Tailor in Korattur, Chennai', template: '%s | Raaji Ladies Fashion' },
  description: 'Ladies tailoring in Korattur, Chennai. Bring your fabric for custom blouse stitching, dress tailoring and other tailoring services.',
  icons: { icon: { url: '/icon.png', type: 'image/png', sizes: '192x192' } },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-IN" className={playfair.variable + ' ' + jakarta.variable}>
      <body className="min-h-screen flex flex-col bg-cream text-charcoal antialiased selection:bg-wine selection:text-white font-sans">
        {children}
      </body>
    </html>
  );
}
