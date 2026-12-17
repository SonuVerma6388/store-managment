import bcrypt from "bcrypt";
import { generateAccessToken } from "../utils/generateTokens.js";

import {
  findUserByEmail,
  createUser,
  findRoleByName,
  findAllEmployees,
  updateEmployeeStatus as updateEmployeeStatusRepo,
  updateEmployeeDetails as updateEmployeeDetailsRepo,
  resetEmployeePassword as resetEmployeePasswordRepo,
} from "../repositories/authRepository.js";

// Reusable validation
const isValidEmail = (email) => {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
};

const isValidIndianPhone = (phone) => {
  return /^[6-9]\d{9}$/.test(phone);
};

// Register a new user
export const registerUser = async (data, allowedRole = "admin") => {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid registration data");
  }

  const first_name = data.first_name?.trim();
  const last_name = data.last_name?.trim() || "";
  const email = data.email?.trim().toLowerCase();
  const password = data.password;

  if (!first_name) {
    throw new Error("First name is required");
  }

  if (!email) {
    throw new Error("Email is required");
  }

  if (!isValidEmail(email)) {
    throw new Error("Please enter a valid email address");
  }

  if (typeof password !== "string" || password.length < 8) {
    throw new Error("Password must contain at least 8 characters");
  }

  if (typeof allowedRole !== "string" || !allowedRole.trim()) {
    throw new Error("A valid user role is required");
  }

  // Check for existing email
  const existingUser = await findUserByEmail(email);

  if (existingUser) {
    throw new Error("Email already exists");
  }

  // Find role
  const role = await findRoleByName(allowedRole);

  if (!role) {
    throw new Error("Role not found");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  let user;

  try {
    user = await createUser({
      first_name,
      last_name,
      email,
      role_id: role.id,
      password: hashedPassword,
    });
  } catch (error) {
    // Handles duplicate emails even if two requests arrive together
    if (error.code === "23505") {
      throw new Error("Email already exists");
    }

    throw error;
  }

  // Safe user response
  const safeUser = {
    id: user.id,
    first_name: user.first_name,
    last_name: user.last_name,
    email: user.email,
    role: allowedRole,
  };

  const token = generateAccessToken({
    ...user,
    role: allowedRole,
  });

  return {
    user: safeUser,
    token,
  };
};

// Login with role verification
export const loginUser = async (email, password, allowedRole) => {
  if (
    typeof email !== "string" ||
    !email.trim() ||
    typeof password !== "string" ||
    !password
  ) {
    throw new Error("Invalid credentials");
  }

  const normalizedEmail = email.trim().toLowerCase();

  const user = await findUserByEmail(normalizedEmail);

  if (!user || !user.is_active) {
    throw new Error("Invalid credentials");
  }

  const isMatch = await bcrypt.compare(password, user.password);

  if (!isMatch) {
    throw new Error("Invalid credentials");
  }

  if (user.role !== allowedRole) {
    throw new Error("You are not authorized to access this portal");
  }

  const { password: _, ...safeUser } = user;

  const token = generateAccessToken(user);

  return {
    user: safeUser,
    token,
  };
};

// Get all employees
export const getAllEmployees = async () => {
  return await findAllEmployees();
};

// Change employee active status
export const changeEmployeeStatus = async (id, is_active) => {
  if (typeof is_active !== "boolean") {
    throw new Error("is_active must be true or false");
  }

  const employee = await updateEmployeeStatusRepo(id, is_active);

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};

// Update employee details
export const editEmployeeDetails = async (data) => {
  if (!data || !data.id) {
    throw new Error("Employee ID is required");
  }

  const first_name = data.first_name?.trim();
  const email = data.email?.trim().toLowerCase();
  const last_name = data.last_name?.trim() || "";
  const phone = data.phone?.trim() || "";

  if (!first_name) {
    throw new Error("First name is required");
  }

  if (!email) {
    throw new Error("Email is required");
  }

  if (!isValidEmail(email)) {
    throw new Error("Please enter a valid email address");
  }

  if (phone && !isValidIndianPhone(phone)) {
    throw new Error("Please enter a valid 10-digit Indian mobile number");
  }

  const employee = await updateEmployeeDetailsRepo({
    id: data.id,
    first_name,
    last_name,
    email,
    phone,
  });

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};

// Reset employee password
export const resetEmployeePassword = async (id, newPassword) => {
  if (typeof newPassword !== "string" || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const employee = await resetEmployeePasswordRepo(id, hashedPassword);

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};
