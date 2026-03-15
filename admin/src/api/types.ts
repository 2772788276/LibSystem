export type ApiResponse<T> = {
  code: number;
  message: string;
  data: T;
};

export type PageResult<T> = {
  page: number;
  pageSize: number;
  total: number;
  items: T[];
};

