import { Button, Input, Text, View } from '@tarojs/components';
import Taro, { useDidShow } from '@tarojs/taro';
import { useState } from 'react';
import { mockLogin } from '@/api/user';
import { getUserToken, setUserProfile, setUserToken } from '@/utils/auth';

export const config = {
  navigationBarTitleText: '登录/绑定',
};

export default function LoginPage() {
  const [name, setName] = useState('');
  const [userNo, setUserNo] = useState('');
  const [loading, setLoading] = useState(false);

  useDidShow(() => {
    const token = getUserToken();
    if (token) {
      Taro.switchTab({ url: '/pages/resources/index' });
    }
  });

  async function onSubmit() {
    if (!name.trim()) {
      await Taro.showToast({ title: '请输入姓名', icon: 'none' });
      return;
    }
    setLoading(true);
    try {
      const result = await mockLogin({
        name: name.trim(),
        userNo: userNo.trim() || undefined,
      });
      setUserToken(result.token);
      setUserProfile(result.user);
      await Taro.showToast({ title: '登录成功', icon: 'success' });
      await Taro.switchTab({ url: '/pages/resources/index' });
    } catch (e: any) {
      await Taro.showToast({ title: e?.message || '登录失败', icon: 'none' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <View className="page-container">
      <View className="card">
        <View className="title" style={{ fontSize: '20px', fontWeight: 'bold' }}>模拟登录/绑定</View>
        <View className="muted" style={{ marginTop: '6px', color: '#666', fontSize: '14px' }}>
          <Text>用于 MVP 演示：输入姓名即可登录并获得 Token。</Text>
        </View>

        <View style={{ marginTop: '20px' }}>
          <View className="muted" style={{ fontSize: '14px', color: '#333' }}>姓名（必填）</View>
          <Input
            value={name}
            placeholder="例如：张三"
            onInput={(ev: any) => setName(ev.detail.value)}
            style={{
              marginTop: '8px',
              padding: '10px 12px',
              background: '#f4f4f4',
              borderRadius: '10px',
            }}
          />
        </View>

        <View style={{ marginTop: '14px' }}>
          <View className="muted" style={{ fontSize: '14px', color: '#333' }}>学号/工号（可选）</View>
          <Input
            value={userNo}
            placeholder="例如：20240001"
            onInput={(ev: any) => setUserNo(ev.detail.value)}
            style={{
              marginTop: '8px',
              padding: '10px 12px',
              background: '#f4f4f4',
              borderRadius: '10px',
            }}
          />
        </View>

        <Button
          style={{ marginTop: '30px', background: '#1677ff', color: '#fff', borderRadius: '8px' }}
          loading={loading}
          disabled={loading}
          onClick={onSubmit}
        >
          立即登录
        </Button>
      </View>
    </View>
  );
}
