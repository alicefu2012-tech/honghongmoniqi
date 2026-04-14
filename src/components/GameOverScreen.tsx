'use client';

import { useEffect, useState } from 'react';
import { Heart, Volume2, RotateCcw, PartyPopper, HeartCrack } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { VOICE_CONFIG } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function GameOverScreen() {
  const { gameState, resetGame } = useGame();
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [endingMessage, setEndingMessage] = useState<string>('');
  const [isLoadingEnding, setIsLoadingEnding] = useState(true);
  const [recordSaved, setRecordSaved] = useState(false);

  // 生成结束对话
  useEffect(() => {
    const generateEnding = async () => {
      if (!gameState.gender || !gameState.scenario || !gameState.voiceType) return;

      setIsLoadingEnding(true);
      setRecordSaved(false);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            gender: gameState.gender,
            scenario: gameState.scenario.title,
            messages: gameState.messages,
            affection: gameState.affection,
            step: gameState.step,
            isGameOver: true,
            won: gameState.won,
          }),
        });

        const data = await response.json();
        setEndingMessage(data.partnerMessage);

        // 生成语音
        const speaker = VOICE_CONFIG[gameState.voiceType].speaker;
        const ttsResponse = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: data.partnerMessage,
            speaker,
            uid: `ending-${gameState.won ? 'win' : 'lose'}`,
          }),
        });

        const ttsData = await ttsResponse.json();
        if (ttsData.audioUri) {
          setAudioUri(ttsData.audioUri);
        }

        // 保存游戏记录
        try {
          const recordResponse = await fetch('/api/game-records', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              scenario: gameState.scenario.title,
              finalScore: gameState.affection,
              result: gameState.won ? '通关' : '失败',
            }),
          });

          if (recordResponse.ok) {
            setRecordSaved(true);
          }
        } catch (error) {
          console.error('Failed to save game record:', error);
          // 不影响游戏体验，只是不保存记录
        }
      } catch (error) {
        console.error('Failed to generate ending:', error);
        // 使用默认结束对话
        if (gameState.won) {
          setEndingMessage('(紧紧抱住你) 好啦，我原谅你了～以后不许再这样了哦！');
        } else {
          setEndingMessage('(冷冷地看着你) 我觉得我们需要冷静一段时间。');
        }
      } finally {
        setIsLoadingEnding(false);
      }
    };

    generateEnding();
  }, [gameState.gender, gameState.scenario, gameState.voiceType, gameState.messages, gameState.affection, gameState.step, gameState.won]);

  // 播放语音
  const playAudio = () => {
    if (audioUri) {
      const audio = new Audio(audioUri);
      audio.play();
    }
  };

  // 重玩
  const handleReplay = () => {
    resetGame();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-lg shadow-2xl">
        <CardContent className="pt-8 pb-8">
          <div className="text-center space-y-6">
            {/* 图标 */}
            <div className="flex justify-center">
              {gameState.won ? (
                <div className="relative">
                  <PartyPopper className="w-20 h-20 text-yellow-500" />
                  <Heart className="w-8 h-8 text-pink-500 absolute -top-2 -right-2 animate-bounce" fill="currentColor" />
                </div>
              ) : (
                <HeartCrack className="w-20 h-20 text-gray-400" />
              )}
            </div>

            {/* 标题 */}
            <div>
              <h2 className="text-2xl font-bold mb-2">
                {gameState.won ? '恭喜通关！' : '游戏结束'}
              </h2>
              <p className="text-gray-500">
                {gameState.won ? '你成功哄好了TA！' : 'TA还是没有原谅你...'}
              </p>
            </div>

            {/* 结束对话 */}
            {isLoadingEnding ? (
              <div className="flex items-center justify-center gap-2 py-8">
                <Heart className="w-5 h-5 text-pink-500 animate-pulse" fill="currentColor" />
                <span className="text-gray-500">正在生成分手台词...</span>
              </div>
            ) : (
              <div className="bg-white rounded-2xl p-6 shadow-inner">
                <p className="text-gray-700 leading-relaxed">{endingMessage}</p>
              </div>
            )}

            {/* 语音播放按钮 */}
            {audioUri && !isLoadingEnding && (
              <Button
                variant="outline"
                className="gap-2"
                onClick={playAudio}
              >
                <Volume2 className="w-4 h-4" />
                播放语音
              </Button>
            )}

            {/* 统计信息 */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="text-gray-500">最终好感度</div>
                  <div className="text-lg font-semibold">{gameState.affection}</div>
                </div>
                <div>
                  <div className="text-gray-500">总轮次</div>
                  <div className="text-lg font-semibold">{gameState.step} / 10</div>
                </div>
              </div>
            </div>

            {/* 提示 */}
            <div className="space-y-2">
              {recordSaved && (
                <div className="bg-green-50 border border-green-200 text-green-700 px-4 py-2 rounded-lg text-sm">
                  ✓ 您的游戏记录已经保存
                </div>
              )}
              <p className="text-sm text-gray-500">
                {gameState.won ? '分享给朋友试试？' : '再试一次？'}
              </p>
            </div>

            {/* 重玩按钮 */}
            <Button
              size="lg"
              className="w-full h-12 text-lg font-semibold"
              onClick={handleReplay}
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              再玩一次
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
