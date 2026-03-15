import { Button, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import { useState } from 'react';
import { getResourceDetail } from '@/api/resource';
import type { Resource } from '@/types/domain';
import { getUserToken } from '@/utils/auth';

export const config = {
  navigationBarTitleText: '资源详情',
};

export default function ResourceDetailPage() {
  const router = useRouter();
  const id = Number((router.params as any)?.id || 0);
  const [detail, setDetail] = useState<Resource | null>(null);
  const [loading, setLoading] = useState(false);

  useDidShow(() => {
    const token = getUserToken();
    if (!token) {
      Taro.redirectTo({ url: '/pages/login/index' });
      return;
    }
    if (id) {
      fetchDetail(id);
    }
  });

  async function fetchDetail(resourceId: number) {
    setLoading(true);
    try {
      const res = await getResourceDetail(resourceId);
      setDetail(res);
    } catch (e) {} finally {
      setLoading(false);
    }
  }

  if (!detail) {
    return <View style={{ padding: '20px', textAlign: 'center' }}>加载中...</View>;
  }

  return (
    <View style={{ padding: '16px', background: '#f5f5f5', minHeight: '100vh' }}>
      <View style={{ background: '#fff', padding: '20px', borderRadius: '8px' }}>
        <View style={{ fontSize: '20px', fontWeight: 'bold', marginBottom: '12px' }}>{detail.name}</View>
        <View style={{ display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '14px', color: '#333' }}>
          <Text>类型: {detail.type}</Text>
          <Text>库存: {detail.stock === 0 ? '不限' : detail.stock}</Text>
          <Text>是否需要审批: {detail.need_audit === 1 ? '是' : '否'}</Text>
          <Text>状态: {detail.status === 1 ? '可用' : '不可用'}</Text>
        </View>
        <View style={{ marginTop: '16px', fontSize: '14px', color: '#666', lineHeight: '1.5' }}>
          <Text style={{ fontWeight: 'bold', color: '#333' }}>描述：</Text>
          <View>{detail.description}</View>
        </View>
      </View>

      <View style={{ marginTop: '24px' }}>
        <Button
          type="primary"
          disabled={detail.status !== 1}
          onClick={() => Taro.navigateTo({ url: `/pages/order-create/index?id=${detail.id}` })}
        >
          {detail.status === 1 ? '立即预约/借用' : '资源不可用'}
        </Button>
      </View>
    </View>
  );
}
