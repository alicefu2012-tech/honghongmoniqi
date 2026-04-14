'use client';

import { Heart } from 'lucide-react';
import { Gender } from '@/types/game';

interface LoadingAnimationProps {
  gender: Gender | null;
}

export default function LoadingAnimation({ gender }: LoadingAnimationProps) {
  const genderLabel = gender === 'female' ? '她' : '他';

  return (
    <div className="flex items-center justify-center gap-2 py-4">
      <Heart
        className="w-6 h-6 text-pink-500 animate-pulse"
        fill="currentColor"
      />
      <span className="text-gray-500 text-sm">{genderLabel}正在思考...</span>
    </div>
  );
}
