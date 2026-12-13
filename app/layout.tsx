import './globals.css';

export const metadata = { title: 'Class Monitoring | FBE, DIU' };
export const viewport = { width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return <html lang="en"><body>{children}</body></html>;
}
