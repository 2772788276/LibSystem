import { Button, Input, Picker, Text, View } from '@tarojs/components';
import Taro, { useDidShow, useRouter } from '@tarojs/taro';
import { useMemo, useState } from 'react';
import { getResourceDetail } from '@/api/resource';
import { createOrder } from '@/api/order';
import type { Resource } from '@/types/domain';
import { getUserToken } from '@/utils/auth';

export const config = {
  navigationBarTitleText: '下单',
};

function toIso(date: string, time: string) {
  const d = new Date(`${date}T${time}:00`);
  return d.toISOString();
}

function todayStr() {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export default function OrderCreatePage() {
  const router = useRouter();
  const id = Number((router.params as any)?.id || 0);

  const [resource, setResource] = useState<Resource | null>(null);
  const [startDate, setStartDate] = useState(todayStr());
  const [startTime, setStartTime] = useState('08:00');
  const [endDate, setEndDate] = useState(todayStr());
  const [endTime, setEndTime] = useState('10:00');
  const [quantity, setQuantity] = useState('1');
  const [purpose, setPurpose] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useDidShow(() => {
    if (!getUserToken()) {
      Taro.redirectTo({ url: '/pages/login/index' });
      return;
    }
    if (id) {
      getResourceDetail(id).then(setResource).catch(() => {});
    }
  });

  async function onSubmit() {
    if (!resource) return;
    const startIso = toIso(startDate, startTime);
    const endIso = toIso(endDate, endTime);

    if (new Date(startIso) >= new Date(endIso)) {
      Taro.showToast({ title: '结束时间必须晚于开始时间', icon: 'none' });
      return;
    }

    setSubmitting(true);
    try {
      await createOrder({
        resource_id: resource.id,
        start_time: startIso,
        end_time: endIso,
        quantity: Number(quantity) || 1,
        purpose,
      });
      Taro.showToast({ title: '下单成功', icon: 'success' });
      setTimeout(() => {
        Taro.switchTab({ url: '/pages/orders/index' });
      }, 1500);
    } catch (e: any) {
      Taro.showToast({ title: e.message || '下单失败', icon: 'none' });
    } finally {
      setSubmitting(false);
    }
  }

  if (!resource) return null;

  return (
    <View style={{ padding: '16px', background: '#f5f5f5', minHeight: '100vh' }}>
      <View style={{ background: '#fff', padding: '16px', borderRadius: '8px', marginBottom: '16px' }}>
        <View style={{ fontSize: '18px', fontWeight: 'bold' }}>{resource.name}</View>
        <View style={{ fontSize: '14px', color: '#666', marginTop: '4px' }}>类型: {resource.type}</View>
      </View>

      <View style={{ background: '#fff', padding: '16px', borderRadius: '8px' }}>
        <View style={{ marginBottom: '16px' }}>
          <View style={{ fontSize: '14px', color: '#333', marginBottom: '8px' }}>开始时间</View>
          <View style={{ display: 'flex', gap: '10px' }}>
            <Picker mode="date" value={startDate} onChange={(e) => setStartDate(e.detail.value)}>
              <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}>{startDate}</View>
            </Picker>
            <Picker mode="time" value={startTime} onChange={(e) => setStartTime(e.detail.value)}>
              <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}>{startTime}</View>
            </Picker>
          </View>
        </View>

        <View style={{ marginBottom: '16px' }}>
          <View style={{ fontSize: '14px', color: '#333', marginBottom: '8px' }}>结束时间</View>
          <View style={{ display: 'flex', gap: '10px' }}>
            <Picker mode="date" value={endDate} onChange={(e) => setEndDate(e.detail.value)}>
              <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}>{endDate}</View>
            </Picker>
            <Picker mode="time" value={endTime} onChange={(e) => setEndTime(e.detail.value)}>
              <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}>{endTime}</View>
            </Picker>
          </View>
        </View>

        {resource.type === '设备' && (
          <View style={{ marginBottom: '16px' }}>
            <View style={{ fontSize: '14px', color: '#333', marginBottom: '8px' }}>借用数量</View>
            <Input
              type="number"
              value={quantity}
              onInput={(e) => setQuantity(e.detail.value)}
              style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}
            />
          </View>
        )}

        <View style={{ marginBottom: '24px' }}>
          <View style={{ fontSize: '14px', color: '#333', marginBottom: '8px' }}>用途/备注</View>
          <Input
            value={purpose}
            onInput={(e) => setPurpose(e.detail.value)}
            placeholder="请填写用途"
            style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px' }}
          />
        </View>

        <Button type="primary" onClick={onSubmit} loading={submitting} disabled={submitting}>
          提交订单
        </Button>
      </View>
    </View>
  );
}
