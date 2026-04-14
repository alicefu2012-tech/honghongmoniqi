import { NextRequest, NextResponse } from 'next/server';
import { findAll, insert } from '@/lib/db';

// 获取所有文章
export async function GET() {
  try {
    const posts = await findAll('blog_posts');

    return NextResponse.json({
      success: true,
      data: posts,
    });
  } catch (error) {
    console.error('Failed to fetch posts:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch posts' },
      { status: 500 }
    );
  }
}

// 创建新文章
export async function POST(request: NextRequest) {
  try {
    const { title, summary, content, category, readTime } = await request.json();

    if (!title || !summary || !content || !category || !readTime) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    const result = await insert('blog_posts', {
      title,
      summary,
      content,
      category,
      read_time: readTime,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Failed to create post:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create post' },
      { status: 500 }
    );
  }
}
