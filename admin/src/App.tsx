import { App as AntApp } from 'antd';
import { AppRoutes } from './routes/AppRoutes';

export function App() {
  return (
    <AntApp>
      <AppRoutes />
    </AntApp>
  );
}
