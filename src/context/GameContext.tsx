'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import {
  GameState,
  Gender,
  Scenario,
  VoiceType,
  Option,
  Message,
  INITIAL_AFFECTION,
  MAX_AFFECTION,
  MIN_AFFECTION,
  WIN_AFFECTION,
  MAX_ROUNDS,
} from '@/types/game';

interface GameContextType {
  gameState: GameState;
  setGender: (gender: Gender) => void;
  setScenario: (scenario: Scenario) => void;
  setVoiceType: (voiceType: VoiceType) => void;
  startGame: () => void;
  selectOption: (option: Option) => void;
  resetGame: () => void;
  addPartnerMessage: (content: string, options: Option[]) => void;
  setLoading: (loading: boolean) => void;
  isLoading: boolean;
}

const GameContext = createContext<GameContextType | undefined>(undefined);

export function GameProvider({ children }: { children: ReactNode }) {
  const [gameState, setGameState] = useState<GameState>({
    step: 0,
    affection: INITIAL_AFFECTION,
    gender: null,
    scenario: null,
    voiceType: null,
    messages: [],
    currentOptions: [],
    gameOver: false,
    won: false,
  });

  const [isLoading, setIsLoading] = useState(false);

  const setGender = useCallback((gender: Gender) => {
    setGameState(prev => ({ ...prev, gender }));
  }, []);

  const setScenario = useCallback((scenario: Scenario) => {
    setGameState(prev => ({ ...prev, scenario }));
  }, []);

  const setVoiceType = useCallback((voiceType: VoiceType) => {
    setGameState(prev => ({ ...prev, voiceType }));
  }, []);

  const setLoading = useCallback((loading: boolean) => {
    setIsLoading(loading);
  }, []);

  // ⚠️ 关键实现要点：使用函数式更新避免闭包陷阱
  const startGame = useCallback(() => {
    setGameState(prev => {
      const gender = prev.gender;
      const scenario = prev.scenario;
      const voiceType = prev.voiceType;

      if (!gender || !scenario || !voiceType) {
        console.error('Missing game config');
        return prev;
      }

      return {
        ...prev,
        step: 1,
        messages: [],
        currentOptions: [],
        gameOver: false,
        won: false,
        affection: INITIAL_AFFECTION,
      };
    });
  }, []);

  const selectOption = useCallback((option: Option) => {
    setGameState(prev => {
      // 更新好感度
      let newAffection = prev.affection + option.score;
      newAffection = Math.max(MIN_AFFECTION, Math.min(MAX_AFFECTION, newAffection));

      // 添加用户消息
      const userMessage: Message = {
        role: 'user',
        content: option.content,
      };

      const newMessages = [...prev.messages, userMessage];
      const newStep = prev.step + 1;

      // 检查游戏结束条件
      let gameOver = false;
      let won = false;

      // 失败条件：好感度低于 MIN_AFFECTION
      if (newAffection < MIN_AFFECTION) {
        gameOver = true;
        won = false;
      }
      // 胜利条件：好感度达到 WIN_AFFECTION
      else if (newAffection >= WIN_AFFECTION) {
        gameOver = true;
        won = true;
      }
      // 失败条件：10轮用完好感度未达标
      else if (newStep > MAX_ROUNDS) {
        gameOver = true;
        won = false;
      }

      return {
        ...prev,
        step: newStep,
        affection: newAffection,
        messages: newMessages,
        currentOptions: gameOver ? [] : prev.currentOptions,
        gameOver,
        won,
      };
    });
  }, []);

  const addPartnerMessage = useCallback((content: string, options: Option[]) => {
    setGameState(prev => {
      const partnerMessage: Message = {
        role: 'partner',
        content,
      };

      return {
        ...prev,
        messages: [...prev.messages, partnerMessage],
        currentOptions: options,
      };
    });
  }, []);

  const resetGame = useCallback(() => {
    setGameState({
      step: 0,
      affection: INITIAL_AFFECTION,
      gender: null,
      scenario: null,
      voiceType: null,
      messages: [],
      currentOptions: [],
      gameOver: false,
      won: false,
    });
  }, []);

  return (
    <GameContext.Provider
      value={{
        gameState,
        setGender,
        setScenario,
        setVoiceType,
        startGame,
        selectOption,
        resetGame,
        addPartnerMessage,
        setLoading,
        isLoading,
      }}
    >
      {children}
    </GameContext.Provider>
  );
}

export function useGame() {
  const context = useContext(GameContext);
  if (context === undefined) {
    throw new Error('useGame must be used within a GameProvider');
  }
  return context;
}
