import { NextRequest, NextResponse } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';
import { Message, Gender } from '@/types/game';

interface ChatRequest {
  gender: Gender;
  scenario: string;
  messages: Message[];
  affection: number;
  step: number;
  isGameOver: boolean;
  won: boolean;
}

interface Option {
  id: string;
  content: string;
  score: number;
}

// 获取情绪表现
function getEmotionState(affection: number): string {
  if (affection < 0) {
    return '非常生气，冷暴力或激烈质问';
  } else if (affection < 30) {
    return '还在生气，但愿意听你说';
  } else if (affection < 60) {
    return '开始软化，嘴上生气但语气缓和';
  } else if (affection < 80) {
    return '快被哄好了，可能撒娇或小声说"哼"';
  } else {
    return '原谅了，但还要你保证不再犯';
  }
}

// 生成系统提示词
function generateSystemPrompt(gender: Gender, scenario: string, affection: number, step: number, isGameOver: boolean, won: boolean): string {
  const emotionState = getEmotionState(affection);
  const genderLabel = gender === 'female' ? '女朋友' : '男朋友';

  if (isGameOver) {
    if (won) {
      return `你是一个${genderLabel}，场景是"${scenario}"。
游戏结束了，玩家成功哄好了你。你的反应：
1. 已经原谅了对方，但还是要对方保证不再犯
2. 表现出甜蜜和开心，可能会撒娇
3. 给对方一个拥抱或亲吻（用文字描述动作）
4. 温柔地说一些甜蜜的话

请直接输出你的回复，不要包含任何标注或解释。回复应该在50字左右。`;
    } else {
      return `你是一个${genderLabel}，场景是"${scenario}"。
游戏结束了，玩家失败了。你的反应：
1. 彻底失望，决定冷战
2. 表现出受伤和愤怒
3. 告诉对方你需要时间冷静
4. 最后可能会说一些绝情的话

请直接输出你的回复，不要包含任何标注或解释。回复应该在50字左右。`;
    }
  }

  return `你是一个${genderLabel}，场景是"${scenario}"。
当前好感度：${affection}，情绪状态：${emotionState}
当前轮次：第${step}轮/共10轮

游戏规则：
- 玩家需要在10轮内把好感度提升到80以上才算胜利
- 好感度低于-50则失败
- 你的情绪会根据好感度变化

任务：
1. 根据玩家选择的选项，做出符合当前情绪的反应
2. 在回复中用括号描述动作和情绪，如"(转过身去，不理你)"、"(叹了口气)"等
3. 回复要真实自然，像真正的情侣吵架

请直接输出你的回复，不要包含任何标注或解释。回复应该在30-50字。`;
}

// 生成选项提示词
function generateOptionsPrompt(gender: Gender, scenario: string, affection: number): string {
  const genderLabel = gender === 'female' ? '女朋友' : '男朋友';

  return `你是一个恋爱模拟游戏的设计师。
场景：${genderLabel}因为"${scenario}"生气了。
当前好感度：${affection}

请生成6个玩家的回复选项，要求：
1. 包含2个加分选项（+5到+20分）：
   - 真诚道歉
   - 具体弥补方案
   - 提起共同回忆
2. 包含4个减分选项（-5到-30分）：
   - 1-2个普通减分：敷衍、转移话题、找借口
   - 2-3个奇葩搞笑选项：离谱到好笑，比如"那我们分手吧"、"你是不是大姨妈来了"、"你怎么这么小心眼"

格式要求（JSON数组）：
[
  {"id": "1", "content": "选项内容", "score": 分数},
  ...
]

注意：
- 选项要自然口语化，像真实对话
- 加分选项要真诚、具体
- 搞笑选项要离谱但不要冒犯
- 不要在选项中标注是加分还是减分
- 只输出JSON数组，不要其他内容`;
}

// 解析LLM返回的选项
function parseOptions(response: string): Option[] {
  try {
    // 尝试直接解析JSON
    const options = JSON.parse(response);
    if (Array.isArray(options)) {
      return options.map(opt => ({
        id: opt.id || Math.random().toString(36).substr(2, 9),
        content: opt.content,
        score: opt.score,
      }));
    }
  } catch (e) {
    // 尝试提取JSON数组
    const jsonMatch = response.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      try {
        const options = JSON.parse(jsonMatch[0]);
        if (Array.isArray(options)) {
          return options.map(opt => ({
            id: opt.id || Math.random().toString(36).substr(2, 9),
            content: opt.content,
            score: opt.score,
          }));
        }
      } catch (e2) {
        console.error('Failed to parse options:', e2);
      }
    }
  }

  // 返回默认选项
  return [
    { id: '1', content: '对不起，我错了，我不该这样', score: 10 },
    { id: '2', content: '我发誓以后不会再犯了', score: 15 },
    { id: '3', content: '你怎么这么小心眼啊', score: -20 },
    { id: '4', content: '那我们分手吧', score: -30 },
    { id: '5', content: '你爱咋咋地吧', score: -15 },
    { id: '6', content: '我刚才在忙，没看到', score: -10 },
  ];
}

export async function POST(request: NextRequest) {
  try {
    const body: ChatRequest = await request.json();
    const { gender, scenario, messages, affection, step, isGameOver, won } = body;

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    // 构建对话历史（包含所有消息）
    const chatHistory = messages.map(msg => ({
      role: msg.role === 'partner' ? 'assistant' as const : 'user' as const,
      content: msg.content,
    }));

    // 生成系统提示词
    const systemPrompt = generateSystemPrompt(gender, scenario, affection, step, isGameOver, won);

    // 构建消息列表
    const llmMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...chatHistory,
    ];

    // 调用LLM生成回复
    const response = await client.invoke(llmMessages, {
      temperature: 0.8,
    });

    const partnerMessage = response.content;

    // 如果游戏结束，不生成选项
    if (isGameOver) {
      return NextResponse.json({
        partnerMessage,
        options: [],
      });
    }

    // 生成选项
    const optionsPrompt = generateOptionsPrompt(gender, scenario, affection);
    const optionsResponse = await client.invoke(
      [
        { role: 'system', content: optionsPrompt },
        { role: 'user', content: '请生成6个选项' },
      ],
      { temperature: 1.0 }
    );

    const options = parseOptions(optionsResponse.content);

    return NextResponse.json({
      partnerMessage,
      options,
    });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      {
        error: 'Failed to generate response',
        partnerMessage: '（沉默了一会儿）...',
        options: [
          { id: '1', content: '对不起，我错了', score: 10 },
          { id: '2', content: '我发誓以后不会再犯了', score: 15 },
          { id: '3', content: '你怎么这么小心眼啊', score: -20 },
          { id: '4', content: '那我们分手吧', score: -30 },
          { id: '5', content: '你爱咋咋地吧', score: -15 },
          { id: '6', content: '我刚才在忙，没看到', score: -10 },
        ],
      },
      { status: 500 }
    );
  }
}
