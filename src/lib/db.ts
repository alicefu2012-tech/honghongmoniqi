import { getSupabaseClient } from '@/storage/database/supabase-client';

// 获取 Supabase 客户端
const getAdminClient = () => {
  return getSupabaseClient(); // 服务端操作，不传 token
};

// 执行 SQL 查询的辅助函数（保持兼容性）
export async function query<T = any>(text: string, params?: any[]) {
  console.log('Query called with:', { text, params });
  // 注意：Supabase SDK 不支持直接执行 SQL
  // 这里保留函数签名以兼容旧代码，但实际应该使用 Supabase SDK 的方法
  throw new Error('Please use Supabase SDK methods instead of raw SQL queries');
}

// 插入数据的辅助函数
export async function insert(table: string, data: any) {
  const client = getAdminClient();
  const { data: result, error } = await client
    .from(table)
    .insert(data)
    .select()
    .single();

  if (error) {
    console.error('Insert failed:', error);
    throw error;
  }

  return result;
}

// 删除数据的辅助函数
export async function remove(table: string, column: string, value: any) {
  const client = getAdminClient();
  const { error } = await client
    .from(table)
    .delete()
    .eq(column, value);

  if (error) {
    console.error('Delete failed:', error);
    throw error;
  }

  return { success: true };
}

// 查询单条数据
export async function findOne(table: string, column: string, value: any) {
  const client = getAdminClient();
  const { data, error } = await client
    .from(table)
    .select('*')
    .eq(column, value)
    .maybeSingle();

  if (error) {
    console.error('Find one failed:', error);
    throw error;
  }

  return data;
}

// 查询所有数据
export async function findAll(table: string) {
  const client = getAdminClient();
  const { data, error } = await client
    .from(table)
    .select('*')
    .order('id', { ascending: true });

  if (error) {
    console.error('Find all failed:', error);
    throw error;
  }

  return data;
}

export default { getAdminClient, insert, remove, findOne, findAll };
