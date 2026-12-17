import { useEffect, useState } from "react";
import { FiUserPlus, FiRefreshCw, FiUsers } from "react-icons/fi";
import api from "../services/api";

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetEmployee, setResetEmployee] = useState(null);
  const [newPassword, setNewPassword] = useState("");
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [editForm, setEditForm] = useState({
    first_name: "",
    last_name: "",
    email: "",
    phone: "",
  });

  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    email: "",
    password: "",
  });

  // Fetch all employees
  const fetchEmployees = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await api.get("/auth/employees");
      setEmployees(response.data.employees || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load employees");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  // Validate employee form
  const validateEmployee = (data, isEdit = false) => {
    const errors = {};

    if (!data.first_name.trim()) {
      errors.first_name = "First name is required.";
    }

    if (!data.email.trim()) {
      errors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = "Enter a valid email address.";
    }

    if (isEdit && data.phone.trim()) {
      if (!/^[6-9]\d{9}$/.test(data.phone.trim())) {
        errors.phone = "Enter a valid 10-digit Indian mobile number.";
      }
    }

    if (!isEdit) {
      if (!data.password) {
        errors.password = "Password is required.";
      } else if (data.password.length < 8) {
        errors.password = "Password must contain at least 8 characters.";
      }
    }

    return errors;
  };

  // Create employee form changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setFormErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // Create employee
  const handleSubmit = async (e) => {
    e.preventDefault();

    const validationErrors = validateEmployee(formData);

    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        ...formData,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        email: formData.email.trim(),
      };

      await api.post("/auth/employees", payload);

      setSuccess("Employee created successfully!");

      setFormData({
        first_name: "",
        last_name: "",
        email: "",
        password: "",
      });

      setFormErrors({});
      setShowForm(false);

      await fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create employee");
    } finally {
      setSubmitting(false);
    }
  };

  // Activate / Deactivate employee
  const handleStatusChange = async (employee) => {
    const newStatus = !employee.is_active;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.patch(`/auth/employees/${employee.id}/status`, {
        is_active: newStatus,
      });

      setSuccess(
        newStatus
          ? "Employee activated successfully!"
          : "Employee deactivated successfully!",
      );

      await fetchEmployees();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update employee status",
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Open edit form
  const handleEditClick = (employee) => {
    setEditingEmployee(employee);

    setEditForm({
      first_name: employee.first_name || "",
      last_name: employee.last_name || "",
      email: employee.email || "",
      phone: employee.phone || "",
    });

    setShowForm(false);
    setResetEmployee(null);
    setFormErrors({});
    setError("");
    setSuccess("");
  };

  // Update employee
  const handleUpdateEmployee = async (e) => {
    e.preventDefault();

    const validationErrors = validateEmployee(editForm, true);

    setFormErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      const payload = {
        ...editForm,
        first_name: editForm.first_name.trim(),
        last_name: editForm.last_name.trim(),
        email: editForm.email.trim(),
        phone: editForm.phone.trim(),
      };

      await api.put(`/auth/employees/${editingEmployee.id}`, payload);

      setSuccess("Employee updated successfully!");
      setEditingEmployee(null);
      setFormErrors({});

      await fetchEmployees();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update employee");
    } finally {
      setSubmitting(false);
    }
  };

  // Reset password
  const handleResetPassword = async (e) => {
    e.preventDefault();

    const errors = {};

    if (!newPassword) {
      errors.password = "New password is required.";
    } else if (newPassword.length < 8) {
      errors.password = "Password must contain at least 8 characters.";
    }

    setFormErrors(errors);

    if (Object.keys(errors).length > 0) return;

    try {
      setSubmitting(true);
      setError("");
      setSuccess("");

      await api.patch(`/auth/employees/${resetEmployee.id}/reset-password`, {
        newPassword,
      });

      setSuccess(`Password reset successfully for ${resetEmployee.first_name}`);

      setResetEmployee(null);
      setNewPassword("");
      setFormErrors({});
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 text-white">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Employee Management</h1>
          <p className="text-slate-400 mt-1">
            Manage your store employees and their accounts.
          </p>
        </div>

        <button
          type="button"
          disabled={submitting}
          onClick={() => {
            setShowForm(!showForm);
            setEditingEmployee(null);
            setResetEmployee(null);
            setFormErrors({});
            setError("");
            setSuccess("");
          }}
          className="flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 transition disabled:opacity-50">
          <FiUserPlus />
          Add Employee
        </button>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400">
          {error}
        </div>
      )}

      {success && (
        <div className="p-3 rounded-xl bg-green-500/10 border border-green-500/30 text-green-400">
          {success}
        </div>
      )}

      {/* Edit Employee Form */}
      {editingEmployee && (
        <form
          onSubmit={handleUpdateEmployee}
          className="bg-[#0B1120] border border-cyan-500/20 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">Edit Employee Details</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {["first_name", "last_name", "email", "phone"].map((field) => (
              <div key={field}>
                <input
                  name={field}
                  type={field === "email" ? "email" : "text"}
                  placeholder={field.replace("_", " ").toUpperCase()}
                  value={editForm[field]}
                  onChange={(e) => {
                    setEditForm((prev) => ({
                      ...prev,
                      [field]: e.target.value,
                    }));

                    setFormErrors((prev) => ({
                      ...prev,
                      [field]: "",
                    }));
                  }}
                  required={field === "first_name" || field === "email"}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 outline-none focus:border-cyan-400"
                />

                {formErrors[field] && (
                  <p className="text-red-400 text-sm mt-1">
                    {formErrors[field]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold disabled:opacity-50">
              {submitting ? "Saving..." : "Save Changes"}
            </button>

            <button
              type="button"
              onClick={() => {
                setEditingEmployee(null);
                setFormErrors({});
              }}
              className="px-5 py-3 rounded-xl bg-slate-700 text-white">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Reset Password Form */}
      {resetEmployee && (
        <form
          onSubmit={handleResetPassword}
          className="bg-[#0B1120] border border-amber-500/20 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">
            Reset Password - {resetEmployee.first_name}
          </h2>

          <div>
            <input
              type="password"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                setFormErrors((prev) => ({
                  ...prev,
                  password: "",
                }));
              }}
              minLength={8}
              required
              className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 outline-none focus:border-cyan-400"
            />

            {formErrors.password && (
              <p className="text-red-400 text-sm mt-1">{formErrors.password}</p>
            )}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-3 rounded-xl bg-amber-500 text-slate-950 font-semibold disabled:opacity-50">
              {submitting ? "Resetting..." : "Reset Password"}
            </button>

            <button
              type="button"
              onClick={() => {
                setResetEmployee(null);
                setNewPassword("");
                setFormErrors({});
              }}
              className="px-5 py-3 rounded-xl bg-slate-700 text-white">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Create Employee Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="bg-[#0B1120] border border-cyan-500/20 rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold">Create New Employee</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              {
                name: "first_name",
                placeholder: "First Name",
                type: "text",
              },
              {
                name: "last_name",
                placeholder: "Last Name",
                type: "text",
              },
              {
                name: "email",
                placeholder: "Email Address",
                type: "email",
              },
              {
                name: "password",
                placeholder: "Temporary Password",
                type: "password",
              },
            ].map((field) => (
              <div key={field.name}>
                <input
                  type={field.type}
                  name={field.name}
                  placeholder={field.placeholder}
                  value={formData[field.name]}
                  onChange={handleChange}
                  required={
                    field.name === "first_name" ||
                    field.name === "email" ||
                    field.name === "password"
                  }
                  minLength={field.name === "password" ? 8 : undefined}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl p-3 outline-none focus:border-cyan-400"
                />

                {formErrors[field.name] && (
                  <p className="text-red-400 text-sm mt-1">
                    {formErrors[field.name]}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="flex gap-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-3 rounded-xl bg-cyan-500 text-slate-950 font-semibold hover:bg-cyan-400 disabled:opacity-50">
              {submitting ? "Creating..." : "Create Employee"}
            </button>

            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setFormErrors({});
                setFormData({
                  first_name: "",
                  last_name: "",
                  email: "",
                  password: "",
                });
              }}
              className="px-5 py-3 rounded-xl bg-slate-700 text-white hover:bg-slate-600">
              Cancel
            </button>
          </div>
        </form>
      )}

      {/* Employee Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="bg-[#0B1120] border border-cyan-500/20 rounded-2xl p-5">
          <div className="flex items-center justify-between">
            <p className="text-slate-400">Total Employees</p>
            <FiUsers className="text-cyan-400 text-xl" />
          </div>

          <h2 className="text-3xl font-bold mt-3">{employees.length}</h2>
        </div>

        <div className="bg-[#0B1120] border border-cyan-500/20 rounded-2xl p-5">
          <p className="text-slate-400">Active Employees</p>

          <h2 className="text-3xl font-bold mt-3">
            {employees.filter((employee) => employee.is_active).length}
          </h2>
        </div>
      </div>

      {/* Employee Table */}
      <div className="bg-[#0B1120] border border-cyan-500/20 rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between p-5 border-b border-slate-800">
          <h2 className="text-lg font-semibold">All Employees</h2>

          <button
            type="button"
            onClick={fetchEmployees}
            disabled={loading}
            className="flex items-center gap-2 text-cyan-400 hover:text-cyan-300 disabled:opacity-50">
            <FiRefreshCw />
            Refresh
          </button>
        </div>

        {loading ? (
          <p className="p-6 text-slate-400">Loading employees...</p>
        ) : employees.length === 0 ? (
          <p className="p-6 text-slate-400">No employees found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-900 text-slate-400 text-sm">
                <tr>
                  <th className="p-4">Employee</th>
                  <th className="p-4">Email</th>
                  <th className="p-4">Role</th>
                  <th className="p-4">Status</th>
                  <th className="p-4">Joined</th>
                  <th className="p-4">Action</th>
                </tr>
              </thead>

              <tbody>
                {employees.map((employee) => (
                  <tr
                    key={employee.id}
                    className="border-t border-slate-800 hover:bg-slate-900/50">
                    <td className="p-4 font-medium">
                      {employee.first_name} {employee.last_name}
                    </td>

                    <td className="p-4 text-slate-400">{employee.email}</td>

                    <td className="p-4">
                      <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs">
                        {employee.role}
                      </span>
                    </td>

                    <td className="p-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs ${
                          employee.is_active
                            ? "bg-green-500/10 text-green-400"
                            : "bg-red-500/10 text-red-400"
                        }`}>
                        {employee.is_active ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="p-4 text-slate-400">
                      {employee.created_at
                        ? new Date(employee.created_at).toLocaleDateString()
                        : "-"}
                    </td>

                    <td className="p-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleEditClick(employee)}
                        className="px-3 py-2 rounded-lg text-xs font-semibold bg-cyan-500/10 text-cyan-400 hover:bg-cyan-500/20 mr-2">
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setResetEmployee(employee);
                          setEditingEmployee(null);
                          setShowForm(false);
                          setNewPassword("");
                          setFormErrors({});
                          setError("");
                          setSuccess("");
                        }}
                        className="px-3 py-2 rounded-lg text-xs font-semibold bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 mr-2">
                        Reset Password
                      </button>

                      <button
                        type="button"
                        disabled={submitting}
                        onClick={() => handleStatusChange(employee)}
                        className={`px-3 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-50 ${
                          employee.is_active
                            ? "bg-red-500/10 text-red-400 hover:bg-red-500/20"
                            : "bg-green-500/10 text-green-400 hover:bg-green-500/20"
                        }`}>
                        {employee.is_active ? "Deactivate" : "Activate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default EmployeesPage;
