import pool from "../config/db.js";
import jwt from "jsonwebtoken"
import User from "../models/userModel.js";
import bcrypt from "bcryptjs";

const genToken = async (id) => {

  try {
    const token = await jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" })
    return token
  } catch (error) {
    console.log(error);

  }

}





export const registerUser = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    const existUser = await pool.query(
      "SELECT * FROM userTable WHERE email = $1",
      [email]
    );

    if (existUser.rows.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await pool.query(
      "INSERT INTO userTable (username, email, password) VALUES ($1, $2, $3) RETURNING *",
      [username, email, hashedPassword]
    );

   res
  .cookie("token", genToken(newUser.rows[0].id), {
    httpOnly: true,
    secure: false, // true in production (HTTPS)
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  }).status(201).json({
      id: newUser.rows[0].id,
      email: newUser.rows[0].email,
      token: await genToken(newUser.rows[0].id),
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Registration failed" });
  }
};

export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await pool.query(
      "SELECT * FROM userTable WHERE email = $1",
      [email]
    );

    if (user.rows.length === 0) {
      return res.status(400).json({ message: "Invalid email" });
    }

    const validPassword = await bcrypt.compare(
      password,
      user.rows[0].password
    );

    if (!validPassword) {
      return res.status(400).json({ message: "Invalid password" });
    }

    res.json({
      id: user.rows[0].id,
      email: user.rows[0].email,
      token: await genToken(user.rows[0].id),
    });

  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Login failed" });
  }
};

export const updateUser = async (req, res) => {
  try {
    const { username, email } = req.body;

    const updatedUser = await pool.query(
      "UPDATE userTable SET username = $1, email = $2 WHERE id = $3 RETURNING *",
      [username, email, req.user.id]
    );

    res.json(updatedUser.rows[0]);

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};