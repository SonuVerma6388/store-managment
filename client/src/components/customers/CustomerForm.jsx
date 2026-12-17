import { useState } from "react";
import api from "../../services/api";

const CustomerForm = ({ customer = null, onSuccess }) => {
  const [formData, setFormData] = useState({
    first_name: customer?.first_name || "",
    last_name: customer?.last_name || "",
    phone: customer?.phone || "",
    email: customer?.email || "",
    address: customer?.address || "",
    city: customer?.city || "",
    state: customer?.state || "",
    postal_code: customer?.postal_code || "",
    gst_number: customer?.gst_number || "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    const phone = formData.phone.trim();
    const email = formData.email.trim();
    const postalCode = formData.postal_code.trim();
    const gstNumber = formData.gst_number.trim().toUpperCase();

    if (!formData.first_name.trim()) {
      newErrors.first_name = "First name is required.";
    }

    if (!/^[6-9]\d{9}$/.test(phone)) {
      newErrors.phone = "Enter a valid 10-digit Indian mobile number.";
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      newErrors.email = "Enter a valid email address.";
    }

    if (postalCode && !/^\d{6}$/.test(postalCode)) {
      newErrors.postal_code = "Postal code must contain 6 digits.";
    }

    if (
      gstNumber &&
      !/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstNumber)
    ) {
      newErrors.gst_number = "Enter a valid GST number.";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        ...formData,
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        phone: formData.phone.trim(),
        email: formData.email.trim(),
        address: formData.address.trim(),
        city: formData.city.trim(),
        state: formData.state.trim(),
        postal_code: formData.postal_code.trim(),
        gst_number: formData.gst_number.trim().toUpperCase(),
      };

      if (customer) {
        await api.put(`/customers/${customer.id}`, payload);
      } else {
        await api.post("/customers", payload);
      }

      onSuccess();
    } catch (error) {
      console.error("Customer save failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {[
        { name: "first_name", placeholder: "First Name" },
        { name: "last_name", placeholder: "Last Name" },
        { name: "phone", placeholder: "Phone Number" },
        { name: "email", placeholder: "Email", type: "email" },
        { name: "city", placeholder: "City" },
        { name: "state", placeholder: "State" },
        { name: "postal_code", placeholder: "Postal Code" },
        { name: "gst_number", placeholder: "GST Number" },
      ].map((field) => (
        <div key={field.name}>
          <input
            name={field.name}
            type={field.type || "text"}
            value={formData[field.name]}
            onChange={handleChange}
            placeholder={field.placeholder}
            className="input w-full"
          />

          {errors[field.name] && (
            <p className="text-red-400 text-sm mt-1">{errors[field.name]}</p>
          )}
        </div>
      ))}

      <textarea
        name="address"
        value={formData.address}
        onChange={handleChange}
        placeholder="Address"
        rows="4"
        className="input md:col-span-2"
      />

      <button
        type="submit"
        disabled={loading}
        className="md:col-span-2 bg-cyan-500 hover:bg-cyan-400 text-black font-semibold py-3 rounded-xl transition-all disabled:opacity-50">
        {loading
          ? "Saving..."
          : customer
            ? "Update Customer"
            : "Create Customer"}
      </button>
    </form>
  );
};

export default CustomerForm;
