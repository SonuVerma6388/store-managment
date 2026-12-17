import { Link } from "react-router-dom";
import { FiShield, FiUsers, FiArrowRight, FiShoppingBag } from "react-icons/fi";

const WelcomePage = () => {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center p-6">
      <div className="w-full max-w-4xl">
        {/* Branding */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-4">
            <div className="bg-blue-600 p-4 rounded-2xl">
              <FiShoppingBag className="text-white text-3xl" />
            </div>
          </div>

          <h1 className="text-4xl font-bold text-white tracking-wide">
            NEXORA
          </h1>

          <p className="text-gray-400 mt-2">Store Management System</p>

          <h2 className="text-2xl font-semibold text-white mt-10">
            Welcome Back!
          </h2>

          <p className="text-gray-400 mt-2">Select your portal to continue.</p>
        </div>

        {/* Login Options */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Admin */}
          <Link
            to="/admin/login"
            className="group bg-gray-900 border border-gray-800 hover:border-blue-500 rounded-2xl p-8 transition duration-300 hover:-translate-y-1">
            <div className="bg-blue-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
              <FiShield className="text-blue-400 text-2xl" />
            </div>

            <h3 className="text-xl font-bold text-white">Admin Portal</h3>

            <p className="text-gray-400 mt-3 leading-relaxed">
              Manage products, employees, inventory, customers, orders and
              reports.
            </p>

            <div className="flex items-center gap-2 text-blue-400 mt-8 font-semibold">
              Admin Login
              <FiArrowRight className="group-hover:translate-x-2 transition" />
            </div>
          </Link>

          {/* Employee */}
          <Link
            to="/employee/login"
            className="group bg-gray-900 border border-gray-800 hover:border-green-500 rounded-2xl p-8 transition duration-300 hover:-translate-y-1">
            <div className="bg-green-600/20 w-14 h-14 rounded-xl flex items-center justify-center mb-6">
              <FiUsers className="text-green-400 text-2xl" />
            </div>

            <h3 className="text-xl font-bold text-white">Employee Portal</h3>

            <p className="text-gray-400 mt-3 leading-relaxed">
              Access the billing counter, process sales, generate receipts and
              view your sales history.
            </p>

            <div className="flex items-center gap-2 text-green-400 mt-8 font-semibold">
              Employee Login
              <FiArrowRight className="group-hover:translate-x-2 transition" />
            </div>
          </Link>
        </div>

        <p className="text-center text-gray-600 text-sm mt-10">
          © {new Date().getFullYear()} NEXORA. All rights reserved.
        </p>
      </div>
    </div>
  );
};

export default WelcomePage;
