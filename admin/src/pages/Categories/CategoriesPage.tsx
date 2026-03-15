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
  createCategory,
  deleteCategory,
  listAdminCategories,
  updateCategory,
  type Category,
} from '../../api/admin';

type EditState =
  | { open: false }
  | {
      open: true;
      mode: 'create' | 'edit';
      record?: Category;
    };

export function CategoriesPage() {
  const { message } = App.useApp();

  const [keyword, setKeyword] = useState('');
  const [status, setStatus] = useState<0 | 1 | ''>('');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [total, setTotal] = useState(0);
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [editState, setEditState] = useState<EditState>({ open: false });
  const [form] = Form.useForm<{
    name: string;
    sort: number;
    status: boolean;
  }>();

  const fetchList = useCallback(async () => {
    setLoading(true);
    try {
      const data = await listAdminCategories({
        page,
        pageSize,
        keyword,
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
  }, [keyword, message, page, pageSize, status]);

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

  return (
    <Space direction="vertical" size={12} style={{ width: '100%' }}>
      <Typography.Title level={4} style={{ margin: 0 }}>
        分类管理
      </Typography.Title>

      <Space wrap>
        <Input.Search
          allowClear
          placeholder="按分类名称搜索"
          style={{ width: 260 }}
          value={keyword}
          onChange={e => setKeyword(e.target.value)}
          onSearch={() => setPage(1)}
        />
        <Select
          style={{ width: 160 }}
          placeholder="状态"
          value={status}
          options={[
            { label: '全部', value: '' },
            { label: '启用', value: 1 },
            { label: '停用', value: 0 },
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
            form.setFieldsValue({ sort: 0, status: true });
            setEditState({ open: true, mode: 'create' });
          }}
        >
          新增分类
        </Button>
      </Space>

      <Table
        rowKey="id"
        loading={loading}
        dataSource={items}
        pagination={pagination}
        columns={[
          { title: 'ID', dataIndex: 'id', width: 80 },
          { title: '名称', dataIndex: 'name' },
          { title: '排序', dataIndex: 'sort', width: 100 },
          {
            title: '状态',
            dataIndex: 'status',
            width: 110,
            render: (v: 0 | 1) =>
              v ? <Tag color="green">启用</Tag> : <Tag>停用</Tag>,
          },
          { title: '创建时间', dataIndex: 'created_at', width: 180 },
          { title: '更新时间', dataIndex: 'updated_at', width: 180 },
          {
            title: '操作',
            key: 'actions',
            width: 240,
            render: (_: unknown, record: Category) => (
              <Space>
                <Button
                  size="small"
                  onClick={() => {
                    form.resetFields();
                    form.setFieldsValue({
                      name: record.name,
                      sort: record.sort,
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
                    Modal.confirm({
                      title: record.status
                        ? '确认停用该分类？'
                        : '确认启用该分类？',
                      content: record.status
                        ? '停用后该分类将不可用于新建资源。'
                        : '启用后该分类可继续使用。',
                      okText: '确认',
                      cancelText: '取消',
                      onOk: async () => {
                        try {
                          await updateCategory(record.id, {
                            status: record.status ? 0 : 1,
                          });
                          message.success('操作成功');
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
                  {record.status ? '停用' : '启用'}
                </Button>
                <Button
                  size="small"
                  danger
                  onClick={() => {
                    Modal.confirm({
                      title: '确认删除该分类？',
                      content: '删除后该分类将不可恢复。',
                      okText: '删除',
                      cancelText: '取消',
                      okButtonProps: { danger: true },
                      onOk: async () => {
                        try {
                          await deleteCategory(record.id);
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
            ? '新增分类'
            : '编辑分类'
        }
        okText="保存"
        cancelText="取消"
        confirmLoading={saving}
        onCancel={() => setEditState({ open: false })}
        onOk={async () => {
          setSaving(true);
          try {
            const values = await form.validateFields();
            if (
              editState.open &&
              editState.mode === 'edit' &&
              editState.record
            ) {
              await updateCategory(editState.record.id, {
                name: values.name,
                sort: values.sort,
                status: values.status ? 1 : 0,
              });
              message.success('更新成功');
            } else {
              await createCategory({
                name: values.name,
                sort: values.sort,
                status: values.status ? 1 : 0,
              });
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
            label="分类名称"
            name="name"
            rules={[{ required: true, message: '请输入分类名称' }]}
          >
            <Input placeholder="例如：体育场地" />
          </Form.Item>
          <Form.Item
            label="排序"
            name="sort"
            rules={[{ required: true, message: '请输入排序' }]}
          >
            <Input type="number" />
          </Form.Item>
          <Form.Item label="状态" name="status" valuePropName="checked">
            <Switch checkedChildren="启用" unCheckedChildren="停用" />
          </Form.Item>
        </Form>
      </Modal>
    </Space>
  );
}
