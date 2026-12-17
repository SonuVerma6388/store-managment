import pool from "../config/db.js";

// Find user by email, including password for authentication
export const findUserByEmail = async (email) => {
  const result = await pool.query(
    `
    SELECT
      users.*,
      roles.name AS role
    FROM users
    LEFT JOIN roles ON users.role_id = roles.id
    WHERE LOWER(users.email) = LOWER($1)
    `,
    [email],
  );

  return result.rows[0];
};

// Create a new user
export const createUser = async ({
  role_id,
  first_name,
  last_name,
  email,
  password,
}) => {
  const result = await pool.query(
    `
    INSERT INTO users (
      role_id,
      first_name,
      last_name,
      email,
      password
    )
    VALUES ($1, $2, $3, $4, $5)
    RETURNING
      id,
      role_id,
      first_name,
      last_name,
      email,
      phone,
      is_active,
      created_at
    `,
    [role_id, first_name, last_name, email, password],
  );

  return result.rows[0];
};

// Find user by ID without exposing password
export const findUserById = async (id) => {
  const result = await pool.query(
    `
    SELECT
      users.id,
      users.role_id,
      users.first_name,
      users.last_name,
      users.email,
      users.phone,
      users.is_active,
      users.created_at,
      users.updated_at,
      roles.name AS role
    FROM users
    LEFT JOIN roles ON users.role_id = roles.id
    WHERE users.id = $1
    `,
    [id],
  );

  return result.rows[0];
};

// Find role by name
export const findRoleByName = async (name) => {
  const result = await pool.query(
    `
    SELECT id, name
    FROM roles
    WHERE LOWER(name) = LOWER($1)
    `,
    [name],
  );

  return result.rows[0];
};

// Get all cashier employees
export const findAllEmployees = async () => {
  const result = await pool.query(
    `
    SELECT
      users.id,
      users.first_name,
      users.last_name,
      users.email,
      users.phone,
      users.is_active,
      users.created_at,
      users.updated_at,
      roles.name AS role
    FROM users
    JOIN roles ON users.role_id = roles.id
    WHERE roles.name = 'cashier'
    ORDER BY users.created_at DESC
    `,
  );

  return result.rows;
};

// Activate or deactivate employee
export const updateEmployeeStatus = async (id, is_active) => {
  const result = await pool.query(
    `
    UPDATE users
    SET
      is_active = $2,
      updated_at = NOW()
    WHERE id = $1
      AND role_id = (
        SELECT id FROM roles WHERE name = 'cashier'
      )
    RETURNING
      id,
      first_name,
      last_name,
      email,
      phone,
      is_active,
      created_at,
      updated_at
    `,
    [id, is_active],
  );

  return result.rows[0];
};

// Update employee details
export const updateEmployeeDetails = async ({
  id,
  first_name,
  last_name,
  email,
  phone,
}) => {
  const result = await pool.query(
    `
    UPDATE users
    SET
      first_name = $2,
      last_name = $3,
      email = $4,
      phone = $5,
      updated_at = NOW()
    WHERE id = $1
      AND role_id = (
        SELECT id FROM roles WHERE name = 'cashier'
      )
    RETURNING
      id,
      first_name,
      last_name,
      email,
      phone,
      is_active,
      created_at,
      updated_at
    `,
    [id, first_name, last_name, email, phone || null],
  );

  return result.rows[0];
};

// Reset employee password
export const resetEmployeePassword = async (id, hashedPassword) => {
  const result = await pool.query(
    `
    UPDATE users
    SET
      password = $2,
      updated_at = NOW()
    WHERE id = $1
      AND role_id = (
        SELECT id FROM roles WHERE name = 'cashier'
      )
    RETURNING
      id,
      first_name,
      last_name,
      email
    `,
    [id, hashedPassword],
  );

  return result.rows[0];
};
