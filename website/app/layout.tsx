import type { Metadata } from 'next';
import './style.css';

export const metadata: Metadata = {
  title: 'Moonlight Christmas Express',
  description: '달빛을 타고 온 크리스마스와 새해 인사를 열어 보세요.',
};

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ko"><body>{children}</body></html>;
}
