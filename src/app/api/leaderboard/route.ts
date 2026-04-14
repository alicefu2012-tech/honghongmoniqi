import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

export async function GET(request: NextRequest) {
  try {
    // 验证用户身份（可选，未登录也可以看排行榜）
    const token = request.cookies.get('auth-token')?.value;
    let currentUserId: number | null = null;

    if (token) {
      const user = await verifyToken(token);
      if (user) {
        currentUserId = user.id;
      }
    }

    const { getSupabaseClient } = await import('@/storage/database/supabase-client');
    const client = getSupabaseClient();

    // 查询排行榜前20名
    const { data, error } = await client
      .from('leaderboard_view')
      .select('*')
      .range(0, 19);

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: data || [],
      currentUserId,
    });
  } catch (error) {
    console.error('获取排行榜失败:', error);
    return NextResponse.json(
      { success: false, error: '获取排行榜失败' },
      { status: 500 }
    );
  }
}
