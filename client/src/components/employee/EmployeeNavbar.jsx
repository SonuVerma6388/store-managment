import { NavLink, useNavigate } from "react-router-dom";
import { FiShoppingCart, FiFileText, FiLogOut } from "react-icons/fi";
import { useAuth } from "../../context/useAuth";

const EmployeeNavbar = () => {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = () => {
    logout();
    navigate("/employee/login");
  };

  const linkClass = ({ isActive }) =>
    `flex items-center gap-2 px-4 py-2 rounded-lg transition ${
      isActive ? "bg-blue-600 text-white" : "text-gray-300 hover:bg-gray-800"
    }`;

  return (
    <nav className="bg-gray-900 border-b border-gray-800 px-6 py-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">NEXORA</h1>
          <p className="text-xs text-gray-400">Employee Portal</p>
        </div>

        <div className="flex items-center gap-3">
          <NavLink to="/employee/pos" className={linkClass}>
            <FiShoppingCart />
            POS
          </NavLink>

          <NavLink to="/employee/sales" className={linkClass}>
            <FiFileText />
            My Sales
          </NavLink>

          <span className="text-gray-300 text-sm">{user?.first_name}</span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white">
            <FiLogOut />
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
};

export default EmployeeNavbar;
