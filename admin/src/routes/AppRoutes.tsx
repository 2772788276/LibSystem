import { Navigate, Route, Routes } from 'react-router-dom';
import { RequireAuth } from './RequireAuth';
import { AdminLayout } from '../layouts/AdminLayout';
import { LoginPage } from '../pages/Login/LoginPage';
import { CategoriesPage } from '../pages/Categories/CategoriesPage';
import { ResourcesPage } from '../pages/Resources/ResourcesPage';
import { OrdersPage } from '../pages/Orders/OrdersPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route element={<RequireAuth />}>
        <Route path="/" element={<AdminLayout />}>
          <Route index element={<Navigate to="/categories" replace />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="resources" element={<ResourcesPage />} />
          <Route path="orders" element={<OrdersPage />} />
        </Route>
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
