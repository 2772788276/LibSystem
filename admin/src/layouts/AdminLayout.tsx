import { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Dropdown, Layout, Menu, Space, Typography } from 'antd';
import type { MenuProps } from 'antd';
import { getAdminUser, logoutAdmin } from '../utils/auth';

const { Header, Sider, Content } = Layout;

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const user = getAdminUser();

  const menuItems = useMemo(
    () => [
      { key: '/categories', label: '分类管理' },
      { key: '/resources', label: '资源管理' },
      { key: '/orders', label: '订单审核' },
    ],
    [],
  );

  const selectedKey = useMemo(() => {
    const pathname = location.pathname;
    if (pathname.startsWith('/resources')) return '/resources';
    if (pathname.startsWith('/orders')) return '/orders';
    return '/categories';
  }, [location.pathname]);

  const handleMenuClick: MenuProps['onClick'] = e => {
    navigate(e.key);
  };

  return (
    <Layout style={{ minHeight: '100%' }}>
      <Sider
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
        width={220}
      >
        <div
          style={{
            height: 48,
            display: 'flex',
            alignItems: 'center',
            padding: '0 16px',
          }}
        >
          <Typography.Text style={{ color: '#fff', fontWeight: 600 }}>
            {collapsed ? '后台' : '后台管理'}
          </Typography.Text>
        </div>
        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={handleMenuClick}
        />
      </Sider>
      <Layout>
        <Header style={{ background: '#fff', padding: '0 16px' }}>
          <Space style={{ width: '100%', justifyContent: 'space-between' }}>
            <Typography.Text>学校开放资源管理系统</Typography.Text>
            <Dropdown
              menu={{
                items: [
                  {
                    key: 'logout',
                    label: '退出登录',
                    onClick: () => {
                      logoutAdmin();
                      navigate('/login', { replace: true });
                    },
                  },
                ],
              }}
              trigger={['click']}
            >
              <Button type="text">
                {user?.username ? `管理员：${user.username}` : '管理员'}
              </Button>
            </Dropdown>
          </Space>
        </Header>
        <Content style={{ padding: 16 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
