import type { Metadata } from 'next';
import { GameProvider } from '@/context/GameContext';
import GameContainer from '@/components/GameContainer';

export const metadata: Metadata = {
  title: '哄哄模拟器 - AI 情侣互动游戏',
  description: 'AI 扮演生气的对象，在10轮内把对方哄好！',
};

export default function Home() {
  return (
    <GameProvider>
      <GameContainer />
    </GameProvider>
  );
}
