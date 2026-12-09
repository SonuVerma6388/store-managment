import express from "express";
import {
  registerAdmin,
  adminLogin,
  employeeLogin,
  createEmployee,
  getMe,
  listEmployees,
  updateEmployeeStatus,
  editEmployee,
  resetEmployeePasswordController,
} from "../controllers/authController.js";

import { authenticate, authorizeRoles } from "../middleware/auth.js";

const router = express.Router();

// Admin authentication
router.post("/admin/login", adminLogin);

// Only existing Admin can create another Admin
router.post(
  "/admin/register",
  authenticate,
  authorizeRoles("admin"),
  registerAdmin,
);

// Employee authentication
router.post("/employee/login", employeeLogin);

// Only Admin can create employees
router.post(
  "/employees",
  authenticate,
  authorizeRoles("admin"),
  createEmployee,
);

// Admin can view all employees
router.get("/employees", authenticate, authorizeRoles("admin"), listEmployees);

// Admin can activate or deactivate employees
router.patch(
  "/employees/:id/status",
  authenticate,
  authorizeRoles("admin"),
  updateEmployeeStatus,
);

// Admin can edit employee details
router.put(
  "/employees/:id",
  authenticate,
  authorizeRoles("admin"),
  editEmployee,
);

router.patch(
  "/employees/:id/reset-password",
  authenticate,
  authorizeRoles("admin"),
  resetEmployeePasswordController,
);
// Current logged-in user
router.get("/me", authenticate, getMe);

export default router;
