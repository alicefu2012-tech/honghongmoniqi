'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Clock, Calendar, Heart } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

interface BlogPost {
  id: number;
  title: string;
  summary: string;
  content: string;
  category: string;
  read_time: string;
  created_at: string;
}

interface BlogDetailPageProps {
  params: Promise<{
    id: string;
  }>;
}

export default function BlogDetailPage({ params }: BlogDetailPageProps) {
  const [postId, setPostId] = useState<string | null>(null);
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    params.then(p => setPostId(p.id));
  }, [params]);

  useEffect(() => {
    if (postId) {
      fetchPost();
    }
  }, [postId]);

  const fetchPost = async () => {
    if (!postId) return;

    try {
      const response = await fetch(`/api/posts/${postId}`);
      const data = await response.json();
      if (data.success) {
        setPost(data.data);
      } else {
        setNotFound(true);
      }
    } catch (error) {
      console.error('Failed to fetch post:', error);
      setNotFound(true);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toISOString().split('T')[0];
  };

  // 处理markdown格式的内容，转换为HTML
  const renderContent = (content: string) => {
    return content.split('\n').map((line, index) => {
      // 处理标题（**标题**）
      if (line.startsWith('**')) {
        const title = line.replace(/\*\*/g, '');
        return (
          <h2 key={index} className="text-xl font-bold mt-6 mb-3 text-gray-900">
            {title}
          </h2>
        );
      }
      // 处理粗体（**粗体**）
      if (line.includes('**')) {
        const parts = line.split('**');
        return (
          <p key={index} className="mb-3 leading-relaxed text-gray-700">
            {parts.map((part, i) =>
              i % 2 === 1 ? (
                <strong key={i} className="font-semibold text-gray-900">
                  {part}
                </strong>
              ) : (
                <span key={i}>{part}</span>
              )
            )}
          </p>
        );
      }
      // 处理空行
      if (line.trim() === '') {
        return <div key={index} className="mb-4" />;
      }
      // 普通段落
      return (
        <p key={index} className="mb-3 leading-relaxed text-gray-700">
          {line}
        </p>
      );
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-12">
            <div className="text-gray-500">加载中...</div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
        <div className="max-w-3xl mx-auto">
          <div className="text-center py-12">
            <h1 className="text-2xl font-bold mb-4">文章不存在</h1>
            <Link href="/blog">
              <Button>
                <ArrowLeft className="w-4 h-4 mr-2" />
                返回攻略列表
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-100 via-purple-50 to-blue-100 p-4">
      <div className="max-w-3xl mx-auto">
        {/* 头部导航 */}
        <div className="mb-8">
          <Link href="/blog">
            <Button variant="ghost" className="mb-4">
              <ArrowLeft className="w-4 h-4 mr-2" />
              返回攻略列表
            </Button>
          </Link>
        </div>

        {/* 文章卡片 */}
        <Card className="shadow-2xl">
          <CardContent className="pt-8 pb-8">
            {/* 文章头部 */}
            <div className="mb-8">
              <div className="flex items-center gap-2 mb-4">
                <span className="text-xs px-3 py-1 bg-purple-100 text-purple-700 rounded-full">
                  {post.category}
                </span>
                <div className="flex items-center gap-4 text-xs text-gray-500">
                  <div className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(post.created_at)}
                  </div>
                  <div className="flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {post.read_time}
                  </div>
                </div>
              </div>
              <h1 className="text-3xl font-bold mb-4 bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
                {post.title}
              </h1>
              <p className="text-lg text-gray-600 leading-relaxed">
                {post.summary}
              </p>
            </div>

            {/* 分割线 */}
            <div className="border-t border-gray-200 my-6" />

            {/* 文章内容 */}
            <article className="prose prose-lg max-w-none">
              {renderContent(post.content)}
            </article>

            {/* 底部分割线 */}
            <div className="border-t border-gray-200 my-8" />

            {/* 文章底部 */}
            <div className="space-y-4">
              <div className="flex items-center justify-center gap-2 text-pink-500">
                <Heart className="w-5 h-5" fill="currentColor" />
                <span className="text-sm">
                  觉得有用的话，快去练练哄哄模拟器吧！
                </span>
              </div>
              <div className="flex justify-center">
                <Link href="/">
                  <Button variant="default" className="gap-2">
                    <BookOpen className="w-4 h-4" />
                    开始游戏
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 底部提示 */}
        <div className="text-center mt-8 text-sm text-gray-500">
          <p>更多恋爱攻略，助你成为哄人高手！</p>
        </div>
      </div>
    </div>
  );
}
