import { findUserById } from "../repositories/authRepository.js";
import {
  registerUser,
  loginUser,
  getAllEmployees,
  changeEmployeeStatus,
  editEmployeeDetails,
  resetEmployeePassword,
} from "../services/authService.js";

// Admin signup
export const registerAdmin = async (req, res) => {
  try {
    // Allow initial admin setup only when no admin exists.
    const { first_name, last_name, email, password } = req.body;

    const result = await registerUser(
      { first_name, last_name, email, password },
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

    const result = await registerUser(
      { first_name, last_name, email, password },
      "cashier",
    );

    res.status(201).json({
      message: "Employee created successfully",
      user: result.user,
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Current logged-in user
export const getMe = async (req, res) => {
  try {
    const user = await findUserById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    const { password, ...safeUser } = user;

    res.json(safeUser);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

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

    if (!first_name || !email) {
      return res.status(400).json({
        message: "First name and email are required",
      });
    }

    const employee = await editEmployeeDetails({
      id: req.params.id,
      first_name,
      last_name,
      email,
      phone,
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

export const resetEmployeePasswordController = async (req, res) => {
  try {
    const { newPassword } = req.body;

    if (!newPassword || newPassword.length < 8) {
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
