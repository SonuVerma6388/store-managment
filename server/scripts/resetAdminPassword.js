import readline from "readline";
import bcrypt from "bcrypt";
import pool from "../config/db.js";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const resetPassword = async () => {
  try {
    const email = "sonu@example.com";

    const password = await ask("Enter your new Admin password: ");

    if (password.length < 8) {
      throw new Error("Password must contain at least 8 characters");
    }

    const user = await pool.query(
      `
      SELECT u.id
      FROM users u
      JOIN roles r ON r.id = u.role_id
      WHERE u.email = $1
        AND r.name = 'admin'
        AND u.is_active = TRUE
      `,
      [email],
    );

    if (user.rowCount === 0) {
      throw new Error("Active Admin account not found");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query("UPDATE users SET password = $1 WHERE id = $2", [
      hashedPassword,
      user.rows[0].id,
    ]);

    console.log("Admin password updated successfully.");
  } catch (error) {
    console.error("Password reset failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await pool.end();
  }
};

resetPassword();
