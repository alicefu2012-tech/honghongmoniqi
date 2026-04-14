'use client';

import { useEffect, useRef, useState } from 'react';
import { Volume2, User, User2 } from 'lucide-react';
import { useGame } from '@/context/GameContext';
import { VOICE_CONFIG, Option, MAX_ROUNDS } from '@/types/game';
import AffectionBar from './AffectionBar';
import LoadingAnimation from './LoadingAnimation';
import { Button } from '@/components/ui/button';

export default function GameScreen() {
  const { gameState, selectOption, addPartnerMessage, setLoading, isLoading } = useGame();
  const [audioUri, setAudioUri] = useState<string | null>(null);
  const [currentAudioMessageId, setCurrentAudioMessageId] = useState<string | null>(null);
  const isGeneratingRef = useRef(false);
  const lastGeneratedStep = useRef(0);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // 自动滚动到底部
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [gameState.messages]);

  // 生成下一轮对话
  useEffect(() => {
    const generateNextRound = async () => {
      // ⚠️ 关键实现要点：防止重复生成
      if (isGeneratingRef.current || isLoading || gameState.gameOver) {
        return;
      }

      // 如果已经有选项了，或者正在生成同一轮，跳过
      if (gameState.currentOptions.length > 0 || lastGeneratedStep.current === gameState.step) {
        return;
      }

      // 如果性别、场景、语音未设置，跳过
      if (!gameState.gender || !gameState.scenario || !gameState.voiceType) {
        return;
      }

      isGeneratingRef.current = true;
      setLoading(true);
      lastGeneratedStep.current = gameState.step;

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
            isGameOver: false,
            won: false,
          }),
        });

        const data = await response.json();
        addPartnerMessage(data.partnerMessage, data.options);
      } catch (error) {
        console.error('Failed to generate response:', error);
        // 使用默认选项
        addPartnerMessage('（沉默了一会儿）...', [
          { id: '1', content: '对不起，我错了', score: 10 },
          { id: '2', content: '我发誓以后不会再犯了', score: 15 },
          { id: '3', content: '你怎么这么小心眼啊', score: -20 },
          { id: '4', content: '那我们分手吧', score: -30 },
          { id: '5', content: '你爱咋咋地吧', score: -15 },
          { id: '6', content: '我刚才在忙，没看到', score: -10 },
        ]);
      } finally {
        isGeneratingRef.current = false;
        setLoading(false);
      }
    };

    generateNextRound();
  }, [
    gameState.step,
    gameState.currentOptions.length,
    gameState.gameOver,
    gameState.gender,
    gameState.scenario,
    gameState.voiceType,
    gameState.messages,
    gameState.affection,
    addPartnerMessage,
    setLoading,
    isLoading,
  ]);

  // 生成语音
  useEffect(() => {
    const generateVoice = async () => {
      // 获取最后一条 partner 消息
      const partnerMessages = gameState.messages.filter(m => m.role === 'partner');
      if (partnerMessages.length === 0) return;

      const lastPartnerMessage = partnerMessages[partnerMessages.length - 1];
      if (!lastPartnerMessage || !gameState.voiceType) return;

      // ⚠️ 关键实现要点：为每条消息生成唯一 ID，避免语音不更新
      const messageId = `${lastPartnerMessage.role}-${lastPartnerMessage.content}-${partnerMessages.length}`;

      // 如果是同一条消息，不重复生成
      if (currentAudioMessageId === messageId) {
        return;
      }

      // 清除旧语音
      setAudioUri(null);
      setCurrentAudioMessageId(messageId);

      try {
        const speaker = VOICE_CONFIG[gameState.voiceType].speaker;
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: lastPartnerMessage.content,
            speaker,
            uid: `game-${gameState.step}`,
          }),
        });

        const data = await response.json();
        if (data.audioUri) {
          setAudioUri(data.audioUri);
        }
      } catch (error) {
        console.error('Failed to generate voice:', error);
      }
    };

    generateVoice();
  }, [gameState.messages, gameState.voiceType, gameState.step, currentAudioMessageId]);

  // 播放语音
  const playAudio = () => {
    if (audioUri) {
      const audio = new Audio(audioUri);
      audio.play();
    }
  };

  // 处理选择选项
  const handleSelectOption = async (option: Option) => {
    // ⚠️ 关键实现要点：选择选项时重置语音
    setAudioUri(null);
    setCurrentAudioMessageId(null);
    selectOption(option);
  };

  if (!gameState.gender || !gameState.scenario || !gameState.voiceType) {
    return null;
  }

  const genderLabel = gameState.gender === 'female' ? '她' : '他';

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 flex flex-col">
      {/* 顶部：好感度进度条 + 轮次显示 */}
      <div className="sticky top-0 bg-white/80 backdrop-blur-sm border-b shadow-sm p-4 z-10">
        <div className="max-w-2xl mx-auto space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium">
              第 {gameState.step} 轮 / 共 {MAX_ROUNDS} 轮
            </span>
          </div>
          <AffectionBar affection={gameState.affection} />
        </div>
      </div>

      {/* 中间：对话区域 */}
      <div className="flex-1 overflow-y-auto p-4">
        <div className="max-w-2xl mx-auto space-y-4">
          {/* 场景说明 */}
          <div className="text-center text-sm text-gray-500 py-2">
            场景：{gameState.scenario.title}
          </div>

          {/* 对话气泡 */}
          {gameState.messages.map((message, index) => (
            <div
              key={index}
              className={`flex items-start gap-2 ${
                message.role === 'user' ? 'flex-row-reverse' : ''
              }`}
            >
              {/* 头像 */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center text-white text-sm font-medium shrink-0 ${
                  message.role === 'partner' ? 'bg-pink-500' : 'bg-blue-500'
                }`}
              >
                {message.role === 'partner' ? (
                  gameState.gender === 'female' ? <User className="w-5 h-5" /> : <User2 className="w-5 h-5" />
                ) : (
                  gameState.gender === 'female' ? <User2 className="w-5 h-5" /> : <User className="w-5 h-5" />
                )}
              </div>

              {/* 消息气泡 */}
              <div
                className={`max-w-[70%] px-4 py-2 rounded-2xl ${
                  message.role === 'partner'
                    ? 'bg-white rounded-bl-md shadow-sm'
                    : 'bg-blue-500 text-white rounded-br-md'
                }`}
              >
                <p className="text-sm leading-relaxed">{message.content}</p>
              </div>
            </div>
          ))}

          {/* 语音播放按钮 */}
          {audioUri && gameState.messages.length > 0 && (
            <div className="flex justify-center">
              <Button
                variant="outline"
                size="sm"
                className="gap-2"
                onClick={playAudio}
              >
                <Volume2 className="w-4 h-4" />
                播放语音
              </Button>
            </div>
          )}

          {/* 加载动画 */}
          {isLoading && <LoadingAnimation gender={gameState.gender} />}

          {/* 滚动到底部 */}
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* 底部：选项区域 */}
      {!isLoading && gameState.currentOptions.length > 0 && (
        <div className="sticky bottom-0 bg-white/80 backdrop-blur-sm border-t shadow-lg p-4">
          <div className="max-w-2xl mx-auto">
            <div className="grid grid-cols-2 gap-2">
              {gameState.currentOptions.map(option => (
                <Button
                  key={option.id}
                  variant="outline"
                  className="h-auto py-3 px-3 text-left justify-start whitespace-normal"
                  onClick={() => handleSelectOption(option)}
                >
                  <span className="text-sm">{option.content}</span>
                </Button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
