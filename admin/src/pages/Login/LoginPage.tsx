import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { App, Button, Card, Form, Input, Space, Typography } from 'antd';
import { adminLogin } from '../../api/admin';
import { getAdminToken, setAdminToken, setAdminUser } from '../../utils/auth';

export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { message } = App.useApp();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (getAdminToken()) navigate('/', { replace: true });
  }, [navigate]);

  return (
    <div
      style={{
        height: '100%',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}
    >
      <Card style={{ width: 420 }}>
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Typography.Title level={4} style={{ margin: 0 }}>
            管理员登录
          </Typography.Title>
          <Typography.Text type="secondary">
            请使用管理员账号登录后台管理端
          </Typography.Text>
          <Form
            layout="vertical"
            onFinish={async (values: {
              username: string;
              password: string;
            }) => {
              setLoading(true);
              try {
                const result = await adminLogin(values);
                setAdminToken(result.token);
                setAdminUser({
                  id: result.admin.id,
                  username: result.admin.username,
                });
                message.success('登录成功');
                const from =
                  (location.state as { from?: string } | null)?.from || '/';
                navigate(from, { replace: true });
              } catch (err) {
                const msg = err instanceof Error ? err.message : '登录失败';
                message.error(msg);
              } finally {
                setLoading(false);
              }
            }}
          >
            <Form.Item
              label="账号"
              name="username"
              rules={[{ required: true, message: '请输入账号' }]}
            >
              <Input placeholder="请输入管理员账号" autoComplete="username" />
            </Form.Item>
            <Form.Item
              label="密码"
              name="password"
              rules={[{ required: true, message: '请输入密码' }]}
            >
              <Input.Password
                placeholder="请输入密码"
                autoComplete="current-password"
              />
            </Form.Item>
            <Button type="primary" htmlType="submit" block loading={loading}>
              登录
            </Button>
          </Form>
        </Space>
      </Card>
    </div>
  );
}
