import {
  FiHome,
  FiBox,
  FiShoppingCart,
  FiUsers,
  FiBarChart2,
  FiMonitor,
  FiLogOut,
  FiUserCheck,
} from "react-icons/fi";

import { NavLink, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useAuth } from "../../context/AuthContext";

const menuItems = [
  { name: "POS", icon: FiMonitor, path: "/admin/pos" },
  { name: "Products", icon: FiBox, path: "/admin/products" },
  { name: "Orders", icon: FiShoppingCart, path: "/admin/orders" },
  { name: "Customers", icon: FiUsers, path: "/admin/customers" },
  { name: "Employees", icon: FiUserCheck, path: "/admin/employees" },
  { name: "Reports", icon: FiBarChart2, path: "/admin/reports" },
  { name: "Dashboard", icon: FiHome, path: "/admin/dashboard" },
];

const Sidebar = () => {
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/admin/login", { replace: true });
  };

  return (
    <aside className="h-screen w-72 bg-[#0B1120]/90 backdrop-blur-xl border-r border-cyan-500/20 flex flex-col">
      <div className="h-20 flex items-center justify-center border-b border-cyan-500/20">
        <h1 className="text-2xl font-bold text-cyan-400 tracking-widest">
          NEXORA
        </h1>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-300 ${
                  isActive
                    ? "bg-cyan-500/10 text-cyan-400 border border-cyan-500/30"
                    : "text-slate-300 hover:bg-cyan-500/5 hover:text-cyan-300"
                }`
              }>
              {({ isActive }) => (
                <motion.div
                  whileHover={{ x: 5 }}
                  className="flex items-center gap-4">
                  <Icon size={20} className={isActive ? "text-cyan-400" : ""} />
                  <span className="font-medium">{item.name}</span>
                </motion.div>
              )}
            </NavLink>
          );
        })}
      </nav>

      <div className="p-4 border-t border-cyan-500/20">
        <div className="rounded-xl bg-cyan-500/5 border border-cyan-500/20 p-4 mb-3">
          <p className="text-sm text-white">
            {user?.first_name} {user?.last_name}
          </p>
          <p className="text-xs text-cyan-400 mt-1">Administrator</p>
        </div>

        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 transition">
          <FiLogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
