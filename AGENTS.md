# 哄哄模拟器 - AI 情侣互动游戏

## 项目概述

这是一个 AI 驱动的情侣互动游戏，玩家需要在 10 轮内通过选择题的方式把生气的 AI 角色哄好。

## 技术栈

- **框架**: Next.js 16 (App Router)
- **语言**: TypeScript 5
- **运行时**: Node.js 24
- **前端**: React 19, Tailwind CSS 4, shadcn/ui
- **AI 集成**: coze-coding-dev-sdk (LLM + TTS)
- **状态管理**: React Context API

## 项目结构

```
src/
├── app/
│   ├── api/
│   │   ├── chat/
│   │   │   └── route.ts       # 对话生成 API
│   │   └── tts/
│   │       └── route.ts       # 语音合成 API
│   ├── blog/
│   │   ├── page.tsx           # 博客列表页
│   │   └── [id]/
│   │       └── page.tsx       # 博客详情页
│   ├── layout.tsx             # 全局布局
│   └── page.tsx               # 主页面
├── components/
│   ├── ui/                    # shadcn/ui 组件（预置）
│   ├── AffectionBar.tsx       # 好感度进度条
│   ├── GameContainer.tsx      # 游戏容器组件
│   ├── GameOverScreen.tsx     # 结束界面
│   ├── GameScreen.tsx         # 游戏主界面
│   ├── LoadingAnimation.tsx   # 加载动画
│   └── StartScreen.tsx        # 开始界面
├── context/
│   └── GameContext.tsx        # 游戏状态管理
├── data/
│   └── blog.ts                # 博客数据
└── types/
    └── game.ts                # 类型定义
```

## 核心功能

### 1. 开始界面
- 选择对方性别（女/男）
- 选择预设场景（5个）
- 选择语音类型（根据性别动态显示）
- 恋爱攻略入口（跳转到博客列表页）

### 1.5 博客系统
- 博客列表页（/blog）：展示所有文章卡片
- 博客详情页（/blog/[id]）：显示文章完整内容
- 已包含3篇实战攻略文章

### 2. 游戏主界面
- 对话气泡显示（对方左侧，用户右侧）
- 好感度进度条（顶部）
- 当前轮次显示（第 X 轮 / 共 10 轮）
- 6个选项按钮（支持换行）
- 语音播放按钮（仅对方消息）
- 加载动画（生成时显示）

### 3. 结束界面
- 成功：撒花动画、甜蜜的结束对话
- 失败：心碎动画、绝情的结束对话

### 4. 博客系统
- **博客列表页**（/blog）
  - 展示所有文章卡片
  - 每张卡片显示标题、摘要、日期、阅读时间、分类
  - 点击卡片进入详情页
- **博客详情页**（/blog/[id]）
  - 显示文章完整内容
  - 支持Markdown格式渲染
  - 底部有返回列表和开始游戏按钮
- **已发布文章**：
  1. 吵架之后的黄金 30 分钟
  2. 为什么「你说得对」是最烂的回复
  3. 道歉的正确打开方式

## 游戏规则

- **初始好感度**: 20
- **范围**: -50 ~ 100
- **胜利条件**: 10轮内好感度 >= 80
- **失败条件**: 好感度 < -50 或 10轮用完好感度 < 80

## 开发命令

```bash
# 安装依赖
pnpm install

# 开发环境（默认端口 5000，支持 HMR）
coze dev

# 生产构建
coze build

# 启动生产环境
coze start

# 类型检查
npx tsc --noEmit
```

## 关键实现要点

### 1. 防止闭包陷阱
使用函数式更新来避免在 `startGame` 等函数中读取旧的 state 值。

### 2. 防止重复生成对话
使用 `useRef` 跟踪生成状态，避免用户快速点击触发多次 API 请求。

### 3. 语音更新问题
为每条消息生成唯一 ID，确保每次生成新的语音。

### 4. 服务器/客户端组件分离
将使用 hooks 的组件标记为 'use client'，避免在服务器组件中调用客户端 hooks。

## API 接口

### POST /api/chat
生成对话和选项

请求体：
```json
{
  "gender": "female",
  "scenario": "忘记纪念日",
  "messages": [],
  "affection": 20,
  "step": 1,
  "isGameOver": false,
  "won": false
}
```

### POST /api/tts
生成语音

请求体：
```json
{
  "text": "你好",
  "speaker": "zh_female_xiaohe_uranus_bigtts",
  "uid": "user123"
}
```

## 测试

所有核心功能已通过测试：
- ✅ 类型检查通过
- ✅ 页面正常加载
- ✅ 对话生成接口正常
- ✅ 语音合成接口正常

## 环境变量

- `COZE_WORKSPACE_PATH`: 项目工作目录（默认 `/workspace/projects/`）
- `DEPLOY_RUN_PORT`: 服务监听端口（默认 5000）
- `COZE_PROJECT_ENV`: 开发环境（DEV）或生产环境（PROD）
