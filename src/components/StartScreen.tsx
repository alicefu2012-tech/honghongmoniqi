'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Heart, User, User2, Play, BookOpen, Trophy } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { Gender, VoiceType, SCENARIOS, VOICE_CONFIG } from '@/types/game';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function StartScreen() {
  const { gameState, setGender, setScenario, setVoiceType, startGame } = useGame();
  const [availableVoices, setAvailableVoices] = useState<{ type: VoiceType; label: string }[]>([]);

  // 根据性别动态更新可用语音
  useEffect(() => {
    if (gameState.gender) {
      const voices = Object.entries(VOICE_CONFIG)
        .filter(([_, config]) => config.gender === gameState.gender)
        .map(([type, config]) => ({ type: type as VoiceType, label: config.label }));
      setAvailableVoices(voices);
      
      // 如果当前选择的语音不适合选中的性别，重置语音选择
      if (gameState.voiceType && VOICE_CONFIG[gameState.voiceType].gender !== gameState.gender) {
        setVoiceType(voices[0]?.type || null);
      }
    } else {
      setAvailableVoices([]);
    }
  }, [gameState.gender, gameState.voiceType, setVoiceType]);

  const canStartGame = gameState.gender && gameState.scenario && gameState.voiceType;

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader className="text-center">
          <div className="flex justify-center mb-4">
            <Heart className="w-16 h-16 text-pink-500" fill="currentColor" />
          </div>
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            哄哄模拟器
          </CardTitle>
          <CardDescription className="text-lg">
            在10轮内把TA哄好，不然就分手！
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* 性别选择 */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">选择对方性别</label>
            <div className="grid grid-cols-2 gap-3">
              <Button
                variant={gameState.gender === 'female' ? 'default' : 'outline'}
                className={`h-20 flex flex-col items-center gap-2 ${
                  gameState.gender === 'female' ? 'bg-pink-500 hover:bg-pink-600' : ''
                }`}
                onClick={() => setGender('female')}
              >
                <User className="w-6 h-6" />
                <span>女</span>
              </Button>
              <Button
                variant={gameState.gender === 'male' ? 'default' : 'outline'}
                className={`h-20 flex flex-col items-center gap-2 ${
                  gameState.gender === 'male' ? 'bg-blue-500 hover:bg-blue-600' : ''
                }`}
                onClick={() => setGender('male')}
              >
                <User2 className="w-6 h-6" />
                <span>男</span>
              </Button>
            </div>
          </div>

          {/* 场景选择 */}
          <div className="space-y-3">
            <label className="text-sm font-medium text-gray-700">选择场景</label>
            <div className="grid grid-cols-1 gap-2">
              {SCENARIOS.map(scenario => (
                <Button
                  key={scenario.id}
                  variant={gameState.scenario?.id === scenario.id ? 'default' : 'outline'}
                  className={`h-auto py-3 px-4 justify-start text-left ${
                    gameState.scenario?.id === scenario.id ? 'bg-purple-500 hover:bg-purple-600' : ''
                  }`}
                  onClick={() => setScenario(scenario)}
                >
                  <div>
                    <div className="font-medium">{scenario.title}</div>
                    <div className="text-xs text-gray-500 mt-1">{scenario.description}</div>
                  </div>
                </Button>
              ))}
            </div>
          </div>

          {/* 语音选择 */}
          {gameState.gender && availableVoices.length > 0 && (
            <div className="space-y-3">
              <label className="text-sm font-medium text-gray-700">选择语音类型</label>
              <div className="grid grid-cols-3 gap-2">
                {availableVoices.map(voice => (
                  <Button
                    key={voice.type}
                    variant={gameState.voiceType === voice.type ? 'default' : 'outline'}
                    className={`h-16 ${
                      gameState.voiceType === voice.type ? 'bg-indigo-500 hover:bg-indigo-600' : ''
                    }`}
                    onClick={() => setVoiceType(voice.type)}
                  >
                    {voice.label}
                  </Button>
                ))}
              </div>
            </div>
          )}

          {/* 开始游戏按钮 */}
          <Button
            size="lg"
            className="w-full h-14 text-lg font-semibold"
            disabled={!canStartGame}
            onClick={startGame}
          >
            <Play className="w-5 h-5 mr-2" />
            开始游戏
          </Button>

          {/* 恋爱攻略入口 */}
          <Link href="/blog">
            <Button
              variant="outline"
              size="lg"
              className="w-full h-12 text-lg gap-2"
            >
              <BookOpen className="w-5 h-5" />
              恋爱攻略
            </Button>
          </Link>

          {/* 排行榜入口 */}
          <Link href="/leaderboard">
            <Button
              variant="outline"
              size="lg"
              className="w-full h-12 text-lg gap-2"
            >
              <Trophy className="w-5 h-5" />
              排行榜
            </Button>
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
