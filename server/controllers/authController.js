import { findUserById } from "../repositories/authRepository.js";
import {
  registerUser,
  loginUser,
  getAllEmployees,
  changeEmployeeStatus,
  editEmployeeDetails,
  resetEmployeePassword,
} from "../services/authService.js";

// Reusable validation helpers
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidIndianPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

// Admin signup
export const registerAdmin = async (req, res) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    const result = await registerUser(
      {
        first_name: first_name?.trim(),
        last_name: last_name?.trim() || "",
        email: email?.trim().toLowerCase(),
        password,
      },
      "admin",
    );

    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Admin login
export const adminLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password, "admin");

    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

// Employee login
export const employeeLogin = async (req, res) => {
  try {
    const { email, password } = req.body;

    const result = await loginUser(email, password, "cashier");

    res.json(result);
  } catch (error) {
    res.status(401).json({ message: error.message });
  }
};

// Admin creates employee
export const createEmployee = async (req, res) => {
  try {
    const { first_name, last_name, email, password } = req.body;

    // Required field validation
    if (typeof first_name !== "string" || !first_name.trim()) {
      return res.status(400).json({
        message: "First name is required",
      });
    }

    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    // Email validation
    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // Password validation
    if (typeof password !== "string" || password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters",
      });
    }

    const result = await registerUser(
      {
        first_name: first_name.trim(),
        last_name: last_name?.trim() || "",
        email: normalizedEmail,
        password,
      },
      "cashier",
    );

    res.status(201).json({
      message: "Employee created successfully",
      user: result.user,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// Current logged-in user
export const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const { password, ...safeUser } = user;

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Get all employees
export const listEmployees = async (req, res) => {
  try {
    const employees = await getAllEmployees();

    res.status(200).json({
      employees,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// Activate or deactivate employee
export const updateEmployeeStatus = async (req, res) => {
  try {
    const { is_active } = req.body;

    if (typeof is_active !== "boolean") {
      return res.status(400).json({
        message: "is_active must be true or false",
      });
    }

    const employee = await changeEmployeeStatus(req.params.id, is_active);

    res.status(200).json({
      message: is_active
        ? "Employee activated successfully"
        : "Employee deactivated successfully",
      employee,
    });
  } catch (error) {
    res.status(404).json({
      message: error.message,
    });
  }
};

// Edit employee details
export const editEmployee = async (req, res) => {
  try {
    const { first_name, last_name, email, phone } = req.body;

    // First name validation
    if (typeof first_name !== "string" || !first_name.trim()) {
      return res.status(400).json({
        message: "First name is required",
      });
    }

    // Email validation
    if (typeof email !== "string" || !email.trim()) {
      return res.status(400).json({
        message: "Email is required",
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!isValidEmail(normalizedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    // Optional phone validation
    const normalizedPhone = phone?.trim() || "";

    if (normalizedPhone && !isValidIndianPhone(normalizedPhone)) {
      return res.status(400).json({
        message: "Please enter a valid 10-digit Indian mobile number",
      });
    }

    const employee = await editEmployeeDetails({
      id: req.params.id,
      first_name: first_name.trim(),
      last_name: last_name?.trim() || "",
      email: normalizedEmail,
      phone: normalizedPhone,
    });

    res.status(200).json({
      message: "Employee updated successfully",
      employee,
    });
  } catch (error) {
    res.status(400).json({
      message: error.message,
    });
  }
};

// Reset employee password
export const resetEmployeePasswordController = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (typeof newPassword !== "string" || newPassword.length < 8) {
      return res.status(400).json({
        message: "Password must be at least 8 characters long",
      });
    }

    const employee = await resetEmployeePassword(req.params.id, newPassword);

    return res.status(200).json({
      message: "Employee password reset successfully",
      employee,
    });
  } catch (error) {
    return res.status(400).json({
      message: error.message,
    });
  }
};
