'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Trophy, Medal, User, Crown, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface LeaderboardEntry {
  user_id: number;
  username: string;
  max_score: number;
  achieved_at: string;
}

export default function LeaderboardPage() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchLeaderboard();
  }, []);

  const fetchLeaderboard = async () => {
    try {
      const response = await fetch('/api/leaderboard');
      const data = await response.json();

      if (data.success) {
        setEntries(data.data);
        setCurrentUserId(data.currentUserId);
      }
    } catch (error) {
      console.error('Failed to fetch leaderboard:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getRankIcon = (rank: number) => {
    if (rank === 1) {
      return <Crown className="w-6 h-6 text-yellow-500" />;
    } else if (rank === 2) {
      return <Medal className="w-6 h-6 text-gray-400" />;
    } else if (rank === 3) {
      return <Medal className="w-6 h-6 text-amber-600" />;
    }
    return null;
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return 'bg-gradient-to-r from-yellow-400 to-yellow-600 text-white';
    } else if (rank === 2) {
      return 'bg-gradient-to-r from-gray-300 to-gray-500 text-white';
    } else if (rank === 3) {
      return 'bg-gradient-to-r from-amber-500 to-amber-700 text-white';
    }
    return 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-orange-50 to-pink-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p className="mt-4 text-gray-500">加载排行榜中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-yellow-100 via-orange-50 to-pink-100 p-4">
      <div className="container mx-auto max-w-3xl">
        {/* 标题卡片 */}
        <Card className="mb-6">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Trophy className="w-16 h-16 text-yellow-500" fill="currentColor" />
            </div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-yellow-500 to-orange-500 bg-clip-text text-transparent">
              排行榜
            </CardTitle>
            <CardDescription className="text-lg">
              哄哄模拟器 - 最高好感度榜单 TOP 20
            </CardDescription>
          </CardHeader>
        </Card>

        {/* 排行榜列表 */}
        <Card>
          <CardContent className="pt-6">
            {entries.length === 0 ? (
              <div className="text-center py-12">
                <Trophy className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 mb-4">还没有上榜记录</p>
                <Link href="/">
                  <Button>
                    开始游戏，冲榜！
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="space-y-2">
                {entries.map((entry, index) => {
                  const isCurrentUser = currentUserId === entry.user_id;
                  return (
                    <div
                      key={entry.user_id}
                      className={`flex items-center gap-4 p-4 rounded-lg transition-all ${
                        isCurrentUser
                          ? 'bg-gradient-to-r from-pink-100 to-purple-100 border-2 border-pink-300 shadow-md'
                          : 'bg-white hover:bg-gray-50'
                      }`}
                    >
                      {/* 排名 */}
                      <div className={`w-12 h-12 rounded-full flex items-center justify-center font-bold ${getRankBadge(index + 1)}`}>
                        {getRankIcon(index + 1) || index + 1}
                      </div>

                      {/* 用户信息 */}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <User className="w-4 h-4 text-gray-400" />
                          <span className="font-medium">{entry.username}</span>
                          {isCurrentUser && (
                            <span className="px-2 py-0.5 bg-pink-500 text-white text-xs rounded-full">
                              你
                            </span>
                          )}
                        </div>
                      </div>

                      {/* 分数 */}
                      <div className="text-right">
                        <div className="text-2xl font-bold text-purple-600">
                          {entry.max_score}
                        </div>
                        <div className="text-xs text-gray-500">
                          {formatDate(entry.achieved_at)}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* 底部提示 */}
        {entries.length > 0 && (
          <Card className="mt-6">
            <CardContent className="pt-6">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Award className="w-4 h-4" />
                <span>
                  只有登录用户的成绩才会上榜。快去玩游戏，冲上排行榜吧！
                </span>
              </div>
            </CardContent>
          </Card>
        )}

        {/* 返回按钮 */}
        <div className="mt-6 text-center">
          <Link href="/">
            <Button variant="outline">
              返回首页
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
