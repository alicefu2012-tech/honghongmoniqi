'use client';

import { useGame } from '@/context/GameContext';
import StartScreen from '@/components/StartScreen';
import GameScreen from '@/components/GameScreen';
import GameOverScreen from '@/components/GameOverScreen';

export default function GameContainer() {
  const { gameState } = useGame();

  // 根据游戏状态显示不同界面
  if (gameState.step === 0) {
    // 开始界面
    return <StartScreen />;
  } else if (gameState.gameOver) {
    // 结束界面
    return <GameOverScreen />;
  } else {
    // 游戏主界面
    return <GameScreen />;
  }
}
