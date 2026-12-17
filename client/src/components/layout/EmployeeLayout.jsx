import EmployeeNavbar from "../employee/EmployeeNavbar";

const EmployeeLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-950">
      <EmployeeNavbar />

      <main className="max-w-7xl mx-auto p-6">{children}</main>
    </div>
  );
};

export default EmployeeLayout;
