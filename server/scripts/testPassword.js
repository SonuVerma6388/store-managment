import bcrypt from "bcrypt";
import pool from "../config/db.js";
import readline from "readline";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

const ask = (question) =>
  new Promise((resolve) => rl.question(question, resolve));

const testPassword = async () => {
  try {
    const password = await ask("Enter your Admin password: ");

    const result = await pool.query(
      `SELECT password FROM users WHERE email = $1`,
      ["sonu@example.com"],
    );

    if (!result.rows.length) {
      throw new Error("Admin account not found");
    }

    const isMatch = await bcrypt.compare(password, result.rows[0].password);

    console.log("Password match:", isMatch);
  } catch (error) {
    console.error(error.message);
  } finally {
    rl.close();
    await pool.end();
  }
};

testPassword();
