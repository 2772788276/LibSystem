import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  App,
  Button,
  Form,
  Input,
  Modal,
  Select,
  Space,
  Switch,
  Table,
  Tag,
  Typography,
} from 'antd';
import type { TablePaginationConfig } from 'antd';
import {
  createResource,
  deleteResource,
  listAdminCategories,
  listAdminResources,
  publishResource,
  unpublishResource,
  updateResource,
  type Category,
  type Resource,
} from '../../api/admin';

type CategoryOption = { label: string; value: number; disabled?: boolean };

type EditState =
  | { open: false }
  | {
      open: true;
      mode: 'create' | 'edit';
      record?: Resource;
    };

export function ResourcesPage() {
  const { message } = App.useApp();

  const [keyword, setKeyword] = useState('');
  const [categoryId, setCategoryId] = useState<number | ''>('');
  const [status, setStatus] = useState<0 | 1 | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<Resource[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [categories, setCategories] = useState<Category[]>([]);
  const [editState, setEditState] = useState<EditState>({ open: false });
  const [form] = Form.useForm<{
    categoryId: number;
    name: string;
    type: Resource['type'];
    description?: string;
    stock: number;
    needAudit: boolean;
    status: boolean;
  }>();

  const loadCategories = useCallback(async () => {
    try {
      const data = await listAdminCategories({ page: 1, pageSize: 1000 });
      setCategories(data.items);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '加载分类失败';
      message.error(msg);
    }
  }, [message]);

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAdminResources({
        page,
        pageSize,
        keyword,
        categoryId,
        status,
      });
      setItems(data.items);
      setTotal(data.total);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '加载失败';
      message.error(msg);
    } finally {
      setLoading(false);
    }
  }, [categoryId, keyword, message, page, pageSize, status]);

  useEffect(() => {
    loadCategories();
  }, [loadCategories]);

  useEffect(() => {
    fetchList();
  }, [fetchList]);

  const categoryOptions = useMemo<CategoryOption[]>(
    () =>
      categories.map(c => ({
        label: c.status ? c.name : `${c.name}（停用）`,
        value: c.id,
        disabled: !c.status,
      })),
    [categories],
  );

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

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Typography.Title level={4} style={{ margin: 0 }}>
        资源管理
      </Typography.Title>

      <Space wrap>
        <Input.Search
          allowClear
          placeholder="按资源名称搜索"
          style={{ width: 260 }}
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => setPage(1)}
        />
        <Select
          style={{ width: 220 }}
          placeholder="分类"
          value={categoryId}
          options={[{ label: '全部', value: '' }, ...categoryOptions]}
          onChange={v => {
            setCategoryId(v);
            setPage(1);
          }}
        />
        <Select
          style={{ width: 160 }}
          placeholder="上架状态"
          value={status}
          options={[
            { label: '全部', value: '' },
            { label: '上架', value: 1 },
            { label: '下架', value: 0 },
          ]}
          onChange={v => {
            setStatus(v);
            setPage(1);
          }}
        />
        <Button
          type="primary"
          onClick={() => {
            form.resetFields();
            form.setFieldsValue({ stock: 0, needAudit: true, status: true });
            setEditState({ open: true, mode: 'create' });
          }}
        >
          新增资源
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: '名称', dataIndex: 'name', width: 220 },
          { title: '类型', dataIndex: 'type', width: 100 },
          { title: '分类', dataIndex: 'category_name', width: 160 },
          { title: '库存', dataIndex: 'stock', width: 90 },
          {
            title: '审核',
            dataIndex: 'need_audit',
            width: 110,
            render: (v: 0 | 1) =>
              v ? (
                <Tag color="orange">需审核</Tag>
              ) : (
                <Tag color="blue">自动通过</Tag>
              ),
          },
          {
            title: '状态',
            dataIndex: 'status',
            width: 110,
            render: (v: 0 | 1) =>
              v ? <Tag color="green">上架</Tag> : <Tag>下架</Tag>,
          },
          { title: '更新时间', dataIndex: 'updated_at', width: 180 },
          {
            title: '操作',
            key: 'actions',
            width: 260,
            render: (_: unknown, record: Resource) => (
              <Space>
                <Button
                  size="small"
                  onClick={() => {
                    form.resetFields();
                    form.setFieldsValue({
                      categoryId: record.category_id,
                      name: record.name,
                      type: record.type,
                      description: record.description ?? '',
                      stock: record.stock,
                      needAudit: !!record.need_audit,
                      status: !!record.status,
                    });
                    setEditState({ open: true, mode: 'edit', record });
                  }}
                >
                  编辑
                </Button>
                <Button
                  size="small"
                  onClick={() => {
                    const on = !record.status;
                    Modal.confirm({
                      title: on ? '确认上架该资源？' : '确认下架该资源？',
                      okText: '确认',
                      cancelText: '取消',
                      onOk: async () => {
                        try {
                          if (on) await publishResource(record.id);
                          else await unpublishResource(record.id);
                          message.success(on ? '上架成功' : '下架成功');
                          fetchList();
                        } catch (err) {
                          const msg =
                            err instanceof Error ? err.message : '操作失败';
                          message.error(msg);
                        }
                      },
                    });
                  }}
                >
                  {record.status ? '下架' : '上架'}
                </Button>
                <Button
                  size="small"
                  danger
                  onClick={() => {
                    Modal.confirm({
                      title: '确认删除该资源？',
                      content: '删除后该资源将不可恢复。',
                      okText: '删除',
                      cancelText: '取消',
                      okButtonProps: { danger: true },
                      onOk: async () => {
                        try {
                          await deleteResource(record.id);
                          message.success('删除成功');
                          fetchList();
                        } catch (err) {
                          const msg =
                            err instanceof Error ? err.message : '删除失败';
                          message.error(msg);
                        }
                      },
                    });
                  }}
                >
                  删除
                </Button>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        open={editState.open}
        title={
          editState.open && editState.mode === 'create'
            ? '新增资源'
            : '编辑资源'
        }
        okText="保存"
        cancelText="取消"
        confirmLoading={saving}
        onCancel={() => setEditState({ open: false })}
        onOk={async () => {
          setSaving(true);
          try {
            const values = await form.validateFields();
            const payload = {
              categoryId: values.categoryId,
              name: values.name,
              type: values.type,
              description: values.description,
              stock: values.stock,
              needAudit: values.needAudit ? 1 : 0,
              status: values.status ? 1 : 0,
            } as const;

            if (
              editState.open &&
              editState.mode === 'edit' &&
              editState.record
            ) {
              await updateResource(editState.record.id, payload);
              message.success('更新成功');
            } else {
              await createResource(payload);
              message.success('创建成功');
            }
            setEditState({ open: false });
            fetchList();
          } catch (err) {
            if (err && typeof err === 'object' && 'errorFields' in (err as any))
              return;
            const msg = err instanceof Error ? err.message : '保存失败';
            message.error(msg);
          } finally {
            setSaving(false);
          }
        }}
      >
        <Form form={form} layout="vertical">
          <Form.Item
            label="分类"
            name="categoryId"
            rules={[{ required: true, message: '请选择分类' }]}
          >
            <Select placeholder="请选择分类" options={categoryOptions} />
          </Form.Item>
          <Form.Item
            label="资源名称"
            name="name"
            rules={[{ required: true, message: '请输入资源名称' }]}
          >
            <Input placeholder="例如：体育馆" />
          </Form.Item>
          <Form.Item
            label="资源类型"
            name="type"
            rules={[{ required: true, message: '请选择资源类型' }]}
          >
            <Select
              placeholder="请选择资源类型"
              options={[
                { label: '场地', value: '场地' },
                { label: '设备', value: '设备' },
                { label: '资料', value: '资料' },
              ]}
            />
          </Form.Item>
          <Form.Item label="描述" name="description">
            <Input.TextArea
              placeholder="可选"
              autoSize={{ minRows: 3, maxRows: 6 }}
            />
          </Form.Item>
          <Form.Item
            label="库存"
            name="stock"
            rules={[{ required: true, message: '请输入库存' }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item
            label="是否需要审核"
            name="needAudit"
            valuePropName="checked"
          >
            <Switch checkedChildren="需要" unCheckedChildren="不需要" />
          </Form.Item>
          <Form.Item label="上架状态" name="status" valuePropName="checked">
            <Switch checkedChildren="上架" unCheckedChildren="下架" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
