import { useState } from "react";
import api from "../../services/api";

const ProductForm = ({ product = null, onSuccess }) => {
  const [formData, setFormData] = useState({
    name: product?.name || "",
    sku: product?.sku || "",
    category: product?.category || "",
    brand: product?.brand || "",
    cost_price: product?.cost_price ?? "",
    selling_price: product?.selling_price ?? "",
    tax_percent: product?.tax_percent ?? 18,
    unit: product?.unit || "pcs",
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

    const cost = Number(formData.cost_price);
    const selling = Number(formData.selling_price);
    const tax = Number(formData.tax_percent);

    if (!formData.name.trim()) {
      newErrors.name = "Product name is required.";
    }

    if (!formData.sku.trim()) {
      newErrors.sku = "SKU is required.";
    }

    if (!formData.category.trim()) {
      newErrors.category = "Category is required.";
    }

    if (formData.cost_price === "" || !Number.isFinite(cost) || cost < 0) {
      newErrors.cost_price = "Enter a valid cost price.";
    }

    if (
      formData.selling_price === "" ||
      !Number.isFinite(selling) ||
      selling <= 0
    ) {
      newErrors.selling_price = "Selling price must be greater than zero.";
    }

    if (Number.isFinite(cost) && Number.isFinite(selling) && selling < cost) {
      newErrors.selling_price =
        "Selling price cannot be lower than cost price.";
    }

    if (
      formData.tax_percent === "" ||
      !Number.isFinite(tax) ||
      tax < 0 ||
      tax > 100
    ) {
      newErrors.tax_percent = "Tax must be between 0 and 100.";
    }

    if (!formData.unit.trim()) {
      newErrors.unit = "Unit is required.";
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
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        category: formData.category.trim(),
        brand: formData.brand.trim(),
        cost_price: Number(formData.cost_price),
        selling_price: Number(formData.selling_price),
        tax_percent: Number(formData.tax_percent),
        unit: formData.unit.trim(),
      };

      if (product) {
        await api.put(`/products/${product.id}`, payload);
      } else {
        await api.post("/products", payload);
      }

      onSuccess();
    } catch (error) {
      console.error("Product save failed:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <input
          name="name"
          value={formData.name}
          placeholder="Product Name"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.name && (
          <p className="text-red-400 text-sm mt-1">{errors.name}</p>
        )}
      </div>

      <div>
        <input
          name="sku"
          value={formData.sku}
          placeholder="SKU"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.sku && (
          <p className="text-red-400 text-sm mt-1">{errors.sku}</p>
        )}
      </div>

      <div>
        <input
          name="category"
          value={formData.category}
          placeholder="Category"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.category && (
          <p className="text-red-400 text-sm mt-1">{errors.category}</p>
        )}
      </div>

      <input
        name="brand"
        value={formData.brand}
        placeholder="Brand"
        onChange={handleChange}
        className="input w-full"
      />

      <div>
        <input
          type="number"
          name="cost_price"
          min="0"
          step="0.01"
          value={formData.cost_price}
          placeholder="Cost Price"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.cost_price && (
          <p className="text-red-400 text-sm mt-1">{errors.cost_price}</p>
        )}
      </div>

      <div>
        <input
          type="number"
          name="selling_price"
          min="0.01"
          step="0.01"
          value={formData.selling_price}
          placeholder="Selling Price"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.selling_price && (
          <p className="text-red-400 text-sm mt-1">{errors.selling_price}</p>
        )}
      </div>

      <div>
        <input
          type="number"
          name="tax_percent"
          min="0"
          max="100"
          step="0.01"
          value={formData.tax_percent}
          placeholder="Tax Percentage"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.tax_percent && (
          <p className="text-red-400 text-sm mt-1">{errors.tax_percent}</p>
        )}
      </div>

      <div>
        <input
          name="unit"
          value={formData.unit}
          placeholder="Unit (pcs, kg, box)"
          onChange={handleChange}
          className="input w-full"
        />
        {errors.unit && (
          <p className="text-red-400 text-sm mt-1">{errors.unit}</p>
        )}
      </div>

      <button
        type="submit"
        disabled={loading}
        className="mt-4 bg-cyan-500 text-black font-semibold rounded-xl py-3 disabled:opacity-50">
        {loading ? "Saving..." : product ? "Update Product" : "Create Product"}
      </button>
    </form>
  );
};

export default ProductForm;
