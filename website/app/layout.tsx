import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'Moonlight Christmas Express',
  description: 'Open a moonlit card with Christmas and New Year wishes.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
