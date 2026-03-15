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
import { cancelOrder, listOrders } from '@/api/order';
import type { Order } from '@/types/domain';
import { getUserToken } from '@/utils/auth';

export const config = {
  navigationBarTitleText: '我的订单',
};

const STATUS_OPTIONS = [
  '全部',
  '待审批',
  '已通过',
  '已拒绝',
  '已取消',
  '使用中',
  '已完成',
  '异常结束',
];

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [statusIndex, setStatusIndex] = useState(0);
  const [loading, setLoading] = useState(false);

  useDidShow(() => {
    if (!getUserToken()) {
      Taro.redirectTo({ url: '/pages/login/index' });
      return;
    }
    fetchOrders(STATUS_OPTIONS[statusIndex]);
  });

  async function fetchOrders(statusStr: string) {
    setLoading(true);
    try {
      const s = statusStr === '全部' ? undefined : statusStr;
      const res = await listOrders({ status: s });
      setOrders(res);
    } catch (e) {} finally {
      setLoading(false);
    }
  }

  function handleStatusChange(e: any) {
    const idx = Number(e.detail.value);
    setStatusIndex(idx);
    fetchOrders(STATUS_OPTIONS[idx]);
  }

  async function handleCancel(id: number) {
    const res = await Taro.showModal({ title: '确认', content: '确定要取消订单吗？' });
    if (res.confirm) {
      try {
        await cancelOrder(id);
        Taro.showToast({ title: '已取消', icon: 'success' });
        fetchOrders(STATUS_OPTIONS[statusIndex]);
      } catch (e: any) {
        Taro.showToast({ title: e.message || '取消失败', icon: 'none' });
      }
    }
  }

  function formatTime(isoStr: string) {
    if (!isoStr) return '';
    const d = new Date(isoStr);
    return `${d.getMonth() + 1}-${d.getDate()} ${d.getHours()}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  return (
    <View style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#f5f5f5' }}>
      <View style={{ padding: '12px', background: '#fff' }}>
        <Picker mode="selector" range={STATUS_OPTIONS} value={statusIndex} onChange={handleStatusChange}>
          <View style={{ padding: '8px 12px', background: '#f4f4f4', borderRadius: '4px', textAlign: 'center' }}>
            筛选状态：{STATUS_OPTIONS[statusIndex]} ▾
          </View>
        </Picker>
      </View>

      <ScrollView scrollY style={{ flex: 1, padding: '12px', boxSizing: 'border-box' }}>
        {orders.map((o) => (
          <View key={o.id} style={{ background: '#fff', padding: '16px', marginBottom: '12px', borderRadius: '8px' }}>
            <View style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #eee', paddingBottom: '8px', marginBottom: '8px' }}>
              <Text style={{ fontWeight: 'bold' }}>订单号: {o.order_no}</Text>
              <Text style={{ color: o.status === '已拒绝' || o.status === '异常结束' ? '#ff4d4f' : '#1677ff' }}>{o.status}</Text>
            </View>
            <View style={{ fontSize: '14px', color: '#333', marginBottom: '4px' }}>资源: {o.resource_name || o.resource_id}</View>
            <View style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>
              时间: {formatTime(o.start_time)} ~ {formatTime(o.end_time)}
            </View>
            <View style={{ fontSize: '14px', color: '#666', marginBottom: '4px' }}>用途: {o.purpose}</View>
            {o.status === '已拒绝' && o.reject_reason && (
              <View style={{ fontSize: '14px', color: '#ff4d4f' }}>拒绝原因: {o.reject_reason}</View>
            )}

            {o.status === '待审批' && (
              <View style={{ marginTop: '12px', textAlign: 'right' }}>
                <Button size="mini" onClick={() => handleCancel(o.id)}>取消订单</Button>
              </View>
            )}
          </View>
        ))}
        {orders.length === 0 && !loading && (
          <View style={{ textAlign: 'center', padding: '40px', color: '#999' }}>暂无订单</View>
        )}
      </ScrollView>
    </View>
  );
}
