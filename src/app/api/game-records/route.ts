import { NextRequest, NextResponse } from 'next/server';
import { insert } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request: NextRequest) {
  try {
    // 验证用户身份
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { success: false, error: '无效的 token' },
        { status: 401 }
      );
    }

    const { scenario, finalScore, result } = await request.json();

    // 验证输入
    if (!scenario || finalScore === undefined || !result) {
      return NextResponse.json(
        { success: false, error: '缺少必要参数' },
        { status: 400 }
      );
    }

    // 验证 result 值
    if (result !== '通关' && result !== '失败') {
      return NextResponse.json(
        { success: false, error: 'result 必须是"通关"或"失败"' },
        { status: 400 }
      );
    }

    // 保存游戏记录（注意：字段名使用 snake_case）
    const record = await insert('game_records', {
      user_id: user.id,
      scenario,
      final_score: finalScore,
      result,
    });

    return NextResponse.json({
      success: true,
      data: record,
    });
  } catch (error) {
    console.error('保存游戏记录失败:', error);
    return NextResponse.json(
      { success: false, error: '保存游戏记录失败' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 验证用户身份
    const token = request.cookies.get('auth-token')?.value;

    if (!token) {
      return NextResponse.json(
        { success: false, error: '未登录' },
        { status: 401 }
      );
    }

    const user = await verifyToken(token);

    if (!user) {
      return NextResponse.json(
        { success: false, error: '无效的 token' },
        { status: 401 }
      );
    }

    const { getSupabaseClient } = await import('@/storage/database/supabase-client');
    const client = getSupabaseClient();

    // 获取用户的所有游戏记录
    const { data, error } = await client
      .from('game_records')
      .select('*')
      .eq('user_id', user.id)
      .order('played_at', { ascending: false });

    if (error) {
      throw error;
    }

    return NextResponse.json({
      success: true,
      data: data || [],
    });
  } catch (error) {
    console.error('获取游戏记录失败:', error);
    return NextResponse.json(
      { success: false, error: '获取游戏记录失败' },
      { status: 500 }
    );
  }
}
