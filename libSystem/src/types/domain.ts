export interface Category {
  id: number;
  name: string;
  description: string;
}

export interface Resource {
  id: number;
  category_id: number;
  name: string;
  type: '场地' | '设备' | '资料';
  description: string;
  stock: number;
  need_audit: number;
  status: number;
  created_at: string;
  updated_at: string;
}

export interface Order {
  id: number;
  order_no: string;
  user_id: number;
  resource_id: number;
  start_time: string;
  end_time: string;
  quantity: number;
  purpose: string;
  status: '待审批' | '已通过' | '已拒绝' | '已取消' | '使用中' | '已完成' | '异常结束';
  reject_reason: string;
  created_at: string;
  updated_at: string;
  resource_name?: string;
  resource_type?: string;
}
