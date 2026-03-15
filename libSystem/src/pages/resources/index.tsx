import {
  Button,
  Input,
  Picker,
  ScrollView,
  Text,
  View,
} from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useMemo, useState } from 'react';
import { listCategories, listResources } from '@/api/resource';
import type { Category, Resource } from '@/types/domain';
import { getUserToken } from '@/utils/auth';

export const config = {
  navigationBarTitleText: '资源列表',
};

export default function ResourcesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [keyword, setKeyword] = useState('');
  const [selectedCategoryId, setSelectedCategoryId] = useState<number | ''>('');
  const [resources, setResources] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);

  useDidShow(() => {
    const token = getUserToken();
    if (!token) {
      Taro.redirectTo({ url: '/pages/login/index' });
      return;
    }
    fetchCategories();
    fetchResources();
  });

  async function fetchCategories() {
    try {
      const res = await listCategories();
      setCategories(res);
    } catch (e) {}
  }

  async function fetchResources(catId = selectedCategoryId, kw = keyword) {
    setLoading(true);
    try {
      const res = await listResources({
        category_id: catId === '' ? undefined : catId,
        keyword: kw,
      });
      setResources(res);
    } catch (e) {} finally {
      setLoading(false);
    }
  }

  const categoryRange = useMemo(() => {
    return [{ id: '', name: '全部' }, ...categories];
  }, [categories]);

  const selectedCategoryIndex = useMemo(() => {
    const idx = categoryRange.findIndex((c) => c.id === selectedCategoryId);
    return idx === -1 ? 0 : idx;
  }, [categoryRange, selectedCategoryId]);

  return (
    <View className="page-container" style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#f5f5f5' }}>
      <View style={{ padding: '12px', background: '#fff', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <Picker
          mode="selector"
          range={categoryRange}
          rangeKey="name"
          onChange={(e) => {
            const idx = Number(e.detail.value);
            const catId = categoryRange[idx].id;
            setSelectedCategoryId(catId);
            fetchResources(catId, keyword);
          }}
        >
          <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px', fontSize: '14px' }}>
            {categoryRange[selectedCategoryIndex]?.name || '分类'} ▾
          </View>
        </Picker>
        <Input
          style={{ flex: 1, padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px', fontSize: '14px' }}
          placeholder="搜索资源名称"
          value={keyword}
          onInput={(e) => setKeyword(e.detail.value)}
          onConfirm={(e) => fetchResources(selectedCategoryId, e.detail.value)}
        />
        <Button size="mini" type="primary" onClick={() => fetchResources()}>搜索</Button>
      </View>

      <ScrollView scrollY style={{ flex: 1, padding: '12px', boxSizing: 'border-box' }}>
        {resources.map((item) => (
          <View
            key={item.id}
            style={{ background: '#fff', padding: '16px', marginBottom: '12px', borderRadius: '8px' }}
            onClick={() => Taro.navigateTo({ url: `/pages/resource-detail/index?id=${item.id}` })}
          >
            <View style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{ fontSize: '16px', fontWeight: 'bold' }}>{item.name}</Text>
              <Text style={{ fontSize: '12px', color: item.status === 1 ? '#52c41a' : '#ff4d4f' }}>
                {item.status === 1 ? '上架' : '下架'}
              </Text>
            </View>
            <View style={{ fontSize: '14px', color: '#666', marginTop: '8px' }}>类型: {item.type}</View>
            <View style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>库存: {item.stock === 0 ? '不限' : item.stock}</View>
          </View>
        ))}
        {resources.length === 0 && !loading && (
          <View style={{ textAlign: 'center', padding: '40px', color: '#999' }}>暂无资源</View>
        )}
      </ScrollView>
    </View>
  );
}
