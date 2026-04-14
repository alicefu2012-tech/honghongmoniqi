import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { insert } from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 生成文章的提示词
    const systemPrompt = `你是一个专业的恋爱情感博主，擅长写轻松幽默、实用有趣的恋爱沟通技巧文章。
你的写作风格：
- 轻松幽默，有网感
- 实用性强，给出具体可操作的建议
- 有时候会用夸张的表达来增加趣味性
- 文章长度控制在 300-500 字
- 偶尔使用粗体（**文字**）来强调重点

请生成一篇恋爱沟通技巧相关的文章，包含：
1. 一个吸引人的标题
2. 一句话摘要
3. 文章正文（包含 2-3 个小标题，用 **小标题** 格式）
4. 一个幽默的结尾，引导读者去玩"哄哄模拟器"

回复格式（JSON）：
{
  "title": "文章标题",
  "summary": "一句话摘要",
  "content": "文章正文（包含 **小标题**）"
}`;

    const response = await client.invoke(
      [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: '请生成一篇新的恋爱沟通技巧文章' },
      ],
      { temperature: 0.9 }
    );

    const content = response.content;

    // 解析 JSON
    let article;
    try {
      article = JSON.parse(content);
    } catch (e) {
      // 如果解析失败，尝试提取 JSON
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        article = JSON.parse(jsonMatch[0]);
      } else {
        throw new Error('Failed to parse article');
      }
    }

    // 确定分类和阅读时间
    const category = '恋爱技巧';
    const readTime = `${Math.ceil(Math.random() * 2 + 2)} 分钟`;

    // 保存到数据库
    const result = await insert('blog_posts', {
      title: article.title,
      summary: article.summary,
      content: article.content,
      category,
      read_time: readTime,
    });

    return NextResponse.json({
      success: true,
      data: result,
    });
  } catch (error) {
    console.error('Failed to generate article:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to generate article' },
      { status: 500 }
    );
  }
}
