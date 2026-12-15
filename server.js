require("dotenv").config();
const express = require("express");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const mysql = require("mysql2/promise");
const path = require("path");

const app = express();
const PORT = Number(process.env.PORT || 3000);

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error("Set JWT_SECRET in .env to a random value of at least 32 characters.");
  process.exit(1);
}

const pool = mysql.createPool({
  host: process.env.DB_HOST || "localhost",
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "careerpath",
  waitForConnections: true,
  connectionLimit: 10
});

app.use(helmet({ contentSecurityPolicy: false }));
app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  message: { message: "Too many attempts. Please try again later." }
});

function makeToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: "2h" }
  );
}

function requireAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return res.status(401).json({ message: "Please log in." });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ message: "Session expired. Please log in again." });
  }
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error(error.message);
    res.status(503).json({ status: "error", database: "unavailable" });
  }
});

app.post("/api/auth/register", authLimiter, async (req, res) => {
  const { fullName, email, password, userType, language } = req.body || {};
  if (!fullName || !email || !password || !userType) {
    return res.status(400).json({ message: "Please complete all required fields." });
  }
  if (String(fullName).trim().length < 2 || String(fullName).length > 100) {
    return res.status(400).json({ message: "Enter a valid name." });
  }
  const normalizedEmail = String(email).trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return res.status(400).json({ message: "Enter a valid email address." });
  }
  if (String(password).length < 10) {
    return res.status(400).json({ message: "Password must be at least 10 characters." });
  }
  if (!["student", "job_seeker"].includes(userType)) {
    return res.status(400).json({ message: "Choose student or job seeker." });
  }

  try {
    const passwordHash = await bcrypt.hash(password, 12);
    const [result] = await pool.execute(
      `INSERT INTO users (full_name, email, password_hash, user_type, preferred_language)
       VALUES (?, ?, ?, ?, ?)`,
      [String(fullName).trim(), normalizedEmail, passwordHash, userType,
       language === "ta" ? "ta" : "en"]
    );
    const user = { id: result.insertId, email: normalizedEmail, role: "user" };
    res.status(201).json({
      message: "Account created successfully.",
      token: makeToken(user),
      user: { id: user.id, fullName: String(fullName).trim(), email: normalizedEmail, userType }
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({ message: "This email is already registered." });
    }
    console.error(error);
    res.status(500).json({ message: "Unable to create account right now." });
  }
});

app.post("/api/auth/login", authLimiter, async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: "Enter your email and password." });
  }
  try {
    const [rows] = await pool.execute(
      "SELECT id, full_name, email, password_hash, user_type, role FROM users WHERE email = ?",
      [String(email).trim().toLowerCase()]
    );
    const user = rows[0];
    if (!user || !(await bcrypt.compare(String(password), user.password_hash))) {
      return res.status(401).json({ message: "Incorrect email or password." });
    }
    res.json({
      message: "Login successful.",
      token: makeToken(user),
      user: { id: user.id, fullName: user.full_name, email: user.email, userType: user.user_type }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to log in right now." });
  }
});

app.get("/api/me", requireAuth, async (req, res) => {
  try {
    const [rows] = await pool.execute(
      `SELECT id, full_name, email, user_type, preferred_language
       FROM users WHERE id = ?`,
      [req.user.id]
    );
    if (!rows[0]) return res.status(404).json({ message: "User not found." });
    res.json({ user: rows[0] });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Unable to load profile." });
  }
});

app.get("*", (_req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

app.listen(PORT, () => console.log(`CareerPath running at http://localhost:${PORT}`));
