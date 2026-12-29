import type { Metadata, Viewport } from 'next';
import './globals.css';

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  title: 'bodyguide. The guide to your body',
  description:
    'Tap any muscle, organ or sore spot on a 3D body. How to train it, what kills it, and when to run to a doctor. Free. Not a doctor. In an emergency call 112 or 108.',
  openGraph: {
    title: 'Guide to your body',
    description:
      'Tap any muscle, organ or sore spot on a 3D body. How to train it, what kills it, and when to run to a doctor. Free. Not a doctor. In an emergency call 112 or 108.',
    type: 'website',
    images: [{ url: '/sites/bodyguide/card.jpg' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Guide to your body',
    description:
      'Tap any muscle, organ or sore spot on a 3D body. How to train it, what kills it, and when to run to a doctor. Free. Not a doctor. In an emergency call 112 or 108.',
    images: ['/sites/bodyguide/card.jpg'],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
