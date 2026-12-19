import type { Metadata } from 'next';
import '@fontsource/schibsted-grotesk/400.css';
import '@fontsource/schibsted-grotesk/500.css';
import '@fontsource/schibsted-grotesk/700.css';
import '@fontsource/schibsted-grotesk/800.css';
import './globals.css';

const appDomain = process.env.NEXT_PUBLIC_APP_DOMAIN || 'localhost:3000';

export const metadata: Metadata = {
  metadataBase: new URL(`${/^localhost|^127\./.test(appDomain) ? 'http' : 'https'}://${appDomain}`),
  title: { default: 'Folio — turn your resume into a portfolio site', template: '%s' },
  description: 'Upload your resume PDF and get a designed portfolio website with its own link in under a minute.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
