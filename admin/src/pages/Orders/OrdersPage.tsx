import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { TablePaginationConfig } from 'antd';
import {
  approveOrder,
  listAdminOrders,
  rejectOrder,
  type Order,
} from '../../api/admin';

type AuditState =
  | { open: false }
  | {
      open: true;
      action: 'approve' | 'reject';
      record: Order;
      saving: boolean;
    };

export function OrdersPage() {
  const { message } = App.useApp();

  const [status, setStatus] = useState<Order['status'] | ''>('');
  const [userId, setUserId] = useState<number | ''>('');
  const [resourceId, setResourceId] = useState<number | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<Order[]>([]);
  const [loading, setLoading] = useState(false);

  const [auditState, setAuditState] = useState<AuditState>({ open: false });
  const [auditForm] = Form.useForm<{ reason?: string }>();

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAdminOrders({
        page,
        pageSize,
        status,
        userId,
        resourceId,
      });
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '加载失败';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  }, [message, page, pageSize, resourceId, status, userId]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const pagination = useMemo<TablePaginationConfig>(
    () => ({
      current: page,
      pageSize,
      total,
      showSizeChanger: true,
      showTotal: t => `共 ${t} 条`,
      onChange: (p, ps) => {
        setPage(p);
        setPageSize(ps);
      },
    }),
    [page, pageSize, total],
  );

  const renderStatus = (s: Order['status']) => {
    if (s === '待审批') return <Tag color="orange">待审批</Tag>;
    if (s === '已通过') return <Tag color="green">已通过</Tag>;
    if (s === '已拒绝') return <Tag color="red">已拒绝</Tag>;
    return <Tag>已取消</Tag>;
  };

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Typography.Title level={4} style={{ margin: 0 }}>
        订单审核
      </Typography.Title>

      <Space wrap>
        <Select
          style={{ width: 180 }}
          placeholder="状态"
          value={status}
          options={[
            { label: '全部', value: '' },
            { label: '待审批', value: '待审批' },
            { label: '已通过', value: '已通过' },
            { label: '已拒绝', value: '已拒绝' },
            { label: '已取消', value: '已取消' },
          ]}
          onChange={v => {
            setStatus(v);
            setPage(1);
          }}
        />
        <Input
          style={{ width: 180 }}
          placeholder="用户 ID（可选）"
          value={userId}
          onChange={e =>
            setUserId(e.target.value ? Number(e.target.value) : '')
          }
        />
        <Input
          style={{ width: 180 }}
          placeholder="资源 ID（可选）"
          value={resourceId}
          onChange={e =>
            setResourceId(e.target.value ? Number(e.target.value) : '')
          }
        />
        <Button onClick={() => fetchList()}>刷新</Button>
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        scroll={{ x: 1200 }}
        columns={[
          { title: '订单号', dataIndex: 'order_no', width: 200 },
          {
            title: '用户',
            key: 'user',
            width: 180,
            render: (_: unknown, r: Order) => (
              <Space direction="vertical" size={0}>
                <span>{r.user_name}</span>
                <Typography.Text type="secondary">{r.user_no}</Typography.Text>
              </Space>
            ),
          },
          {
            title: '资源',
            key: 'resource',
            width: 220,
            render: (_: unknown, r: Order) => (
              <Space direction="vertical" size={0}>
                <span>{r.resource_name}</span>
                <Typography.Text type="secondary">
                  {r.resource_type}
                </Typography.Text>
              </Space>
            ),
          },
          { title: '数量', dataIndex: 'quantity', width: 90 },
          { title: '开始时间', dataIndex: 'start_time', width: 180 },
          { title: '结束时间', dataIndex: 'end_time', width: 180 },
          {
            title: '状态',
            dataIndex: 'status',
            width: 110,
            render: (s: Order['status']) => renderStatus(s),
          },
          { title: '备注', dataIndex: 'remark', width: 220 },
          { title: '审核理由', dataIndex: 'audit_reason', width: 220 },
          { title: '取消理由', dataIndex: 'cancel_reason', width: 220 },
          { title: '创建时间', dataIndex: 'created_at', width: 180 },
          {
            title: '操作',
            key: 'actions',
            fixed: 'right',
            width: 180,
            render: (_: unknown, record: Order) => {
              const disabled = record.status !== '待审批';
              return (
                <Space>
                  <Button
                    size="small"
                    type="primary"
                    disabled={disabled}
                    onClick={() => {
                      auditForm.resetFields();
                      setAuditState({
                        open: true,
                        action: 'approve',
                        record,
                        saving: false,
                      });
                    }}
                  >
                    通过
                  </Button>
                  <Button
                    size="small"
                    danger
                    disabled={disabled}
                    onClick={() => {
                      auditForm.resetFields();
                      setAuditState({
                        open: true,
                        action: 'reject',
                        record,
                        saving: false,
                      });
                    }}
                  >
                    拒绝
                  </Button>
                </Space>
              );
            },
          },
        ]}
      />

      <Modal
        open={auditState.open}
        title={
          auditState.open && auditState.action === 'approve'
            ? `审核通过：${auditState.record.order_no}`
            : auditState.open
              ? `审核拒绝：${auditState.record.order_no}`
              : ''
        }
        okText="确认"
        cancelText="取消"
        confirmLoading={auditState.open ? auditState.saving : false}
        onCancel={() => setAuditState({ open: false })}
        onOk={async () => {
          if (!auditState.open) return;
          setAuditState({ ...auditState, saving: true });
          try {
            const values = await auditForm.validateFields();
            if (auditState.action === 'approve') {
              await approveOrder(auditState.record.id, {
                reason: values.reason,
              });
              message.success('审核通过');
            } else {
              await rejectOrder(auditState.record.id, {
                reason: values.reason || '',
              });
              message.success('审核已拒绝');
            }
            setAuditState({ open: false });
            fetchList();
          } catch (err) {
            if (err && typeof err === 'object' && 'errorFields' in (err as any))
              return;
            const msg = err instanceof Error ? err.message : '操作失败';
            message.error(msg);
          } finally {
            if (auditState.open)
              setAuditState(s => (s.open ? { ...s, saving: false } : s));
          }
        }}
      >
        <Form form={auditForm} layout="vertical">
          <Form.Item
            label="理由"
            name="reason"
            rules={
              auditState.open && auditState.action === 'reject'
                ? [{ required: true, message: '请输入拒绝理由' }]
                : undefined
            }
          >
            <Input.TextArea
              placeholder={
                auditState.open && auditState.action === 'reject'
                  ? '请输入拒绝理由'
                  : '可选'
              }
            />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
