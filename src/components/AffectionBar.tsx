'use client';

import { MIN_AFFECTION, MAX_AFFECTION } from '@/types/game';

interface AffectionBarProps {
  affection: number;
}

export default function AffectionBar({ affection }: AffectionBarProps) {
  // 计算进度条宽度（归一化到0-100%）
  const percentage = ((affection - MIN_AFFECTION) / (MAX_AFFECTION - MIN_AFFECTION)) * 100;

  // 根据好感度获取颜色
  const getColor = () => {
    if (affection < 0) return '#ef4444'; // 红色
    if (affection < 50) return '#f59e0b'; // 黄色
    if (affection < 80) return '#3b82f6'; // 蓝色
    return '#22c55e'; // 绿色
  };

  // 获取状态文本
  const getStatusText = () => {
    if (affection < 0) return '非常生气';
    if (affection < 30) return '还在生气';
    if (affection < 60) return '开始软化';
    if (affection < 80) return '快哄好了';
    return '原谅你了';
  };

  return (
    <div className="w-full space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="text-gray-600">好感度</span>
        <span className="font-medium" style={{ color: getColor() }}>
          {getStatusText()}
        </span>
      </div>
      {/* ⚠️ 关键实现要点：使用原生 div 实现进度条 */}
      <div className="flex-1 bg-gray-200 rounded-full h-4 overflow-hidden">
        <div
          className="h-full rounded-full transition-all duration-500 ease-out"
          style={{
            width: `${percentage}%`,
            backgroundColor: getColor(),
          }}
        />
      </div>
    </div>
  );
}
