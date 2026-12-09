import bcrypt from "bcrypt";
import {
  findUserByEmail,
  createUser,
  findRoleByName,
  findAllEmployees,
  updateEmployeeStatus as updateEmployeeStatusRepo,
  updateEmployeeDetails as updateEmployeeDetailsRepo,
  resetEmployeePassword as resetEmployeePasswordRepo,
} from "../repositories/authRepository.js";

// Register a new user with an explicitly permitted role
export const registerUser = async (data, allowedRole = "admin") => {
  const existingUser = await findUserByEmail(data.email);

  if (existingUser) {
    throw new Error("Email already exists");
  }

  const role = await findRoleByName(allowedRole);

  if (!role) {
    throw new Error("Role not found");
  }

  const hashedPassword = await bcrypt.hash(data.password, 10);

  const user = await createUser({
    ...data,
    role_id: role.id,
    password: hashedPassword,
  });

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

  return { user: safeUser, token };
};

// Login with role verification
export const loginUser = async (email, password, allowedRole) => {
  const user = await findUserByEmail(email);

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

export const getAllEmployees = async () => {
  return await findAllEmployees();
};

// Change employee active status
export const changeEmployeeStatus = async (id, is_active) => {
  const employee = await updateEmployeeStatusRepo(id, is_active);

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};

// Update employee details
export const editEmployeeDetails = async (data) => {
  const employee = await updateEmployeeDetailsRepo(data);

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};

export const resetEmployeePassword = async (id, newPassword) => {
  if (!newPassword || newPassword.length < 8) {
    throw new Error("Password must be at least 8 characters long");
  }

  const hashedPassword = await bcrypt.hash(newPassword, 10);

  const employee = await resetEmployeePasswordRepo(id, hashedPassword);

  if (!employee) {
    throw new Error("Employee not found");
  }

  return employee;
};
