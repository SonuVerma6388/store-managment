import { Routes, Route, Navigate } from "react-router-dom";

import MainLayout from "../layouts/MainLayout";

import DashboardPage from "../pages/DashboardPage";
import ProductsPage from "../pages/ProductsPage";
import CustomersPage from "../pages/CustomersPage";
import POSPage from "../pages/POSPage";
import OrdersPage from "../pages/OrdersPage";
import EmployeesPage from "../pages/EmployeesPage";
import LoginPage from "../pages/LoginPage";
import EmployeeSalesPage from "../pages/EmployeeSalesPage";
import EmployeeLayout from "../components/layout/EmployeeLayout";
import WelcomePage from "../pages/WelcomePage";

import ProtectedRoute from "./ProtectedRoute";

const AppRoutes = () => {
  return (
    <Routes>
      {/* Default Route */}
      <Route path="/" element={<WelcomePage />} />
      <Route path="*" element={<Navigate to="/" replace />} />

      {/* Login Pages */}
      <Route path="/admin/login" element={<LoginPage role="admin" />} />
      <Route path="/employee/login" element={<LoginPage role="cashier" />} />

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={["admin"]} />}>
        <Route
          path="/admin/dashboard"
          element={
            <MainLayout>
              <DashboardPage />
            </MainLayout>
          }
        />

        <Route
          path="/admin/products"
          element={
            <MainLayout>
              <ProductsPage />
            </MainLayout>
          }
        />

        <Route
          path="/admin/customers"
          element={
            <MainLayout>
              <CustomersPage />
            </MainLayout>
          }
        />

        <Route
          path="/admin/orders"
          element={
            <MainLayout>
              <OrdersPage />
            </MainLayout>
          }
        />

        <Route
          path="/admin/pos"
          element={
            <MainLayout>
              <POSPage />
            </MainLayout>
          }
        />

        <Route
          path="/admin/employees"
          element={
            <MainLayout>
              <EmployeesPage />
            </MainLayout>
          }
        />
      </Route>

      {/* Employee Protected Routes */}
      <Route element={<ProtectedRoute allowedRoles={["cashier"]} />}>
        <Route
          path="/employee/pos"
          element={
            <EmployeeLayout>
              <POSPage />
            </EmployeeLayout>
          }
        />

        <Route
          path="/employee/sales"
          element={
            <EmployeeLayout>
              <EmployeeSalesPage />
            </EmployeeLayout>
          }
        />
      </Route>
    </Routes>
  );
};

export default AppRoutes;
