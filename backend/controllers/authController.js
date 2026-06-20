import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const normalizeEmail = (email = "") => String(email).trim().toLowerCase();

export const register = async (req, res) => {
  try {
    const { email, password, role, username, first_name, last_name, avatar_url } = req.body;
    const allowedRoles = ["student", "teacher", "admin"];
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Email và password là bắt buộc" });
    }

    const existedUser = await User.findOne({ email: normalizedEmail });
    if (existedUser) {
      return res.status(409).json({ message: "Email đã tồn tại" });
    }

    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({ message: "Role không hợp lệ" });
    }

    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);
    const emailPrefix = String(normalizedEmail).split("@")[0] || "user";
    const normalizedUsername = String(username || emailPrefix).trim();

    const newUser = await User.create({
      email: normalizedEmail,
      username: normalizedUsername,
      password: hashedPassword,
      first_name: String(first_name || "").trim(),
      last_name: String(last_name || "").trim(),
      avatar_url: String(avatar_url || "").trim(),
      role: role || "student",
    });

    return res.status(201).json({
      message: "Đăng ký thành công",
      user: {
        id: newUser._id,
        username: newUser.username,
        email: newUser.email,
        role: newUser.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    if (!normalizedEmail || !password) {
      return res.status(400).json({ message: "Email và password là bắt buộc" });
    }

    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({ message: "Sai email hoặc mật khẩu" });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Sai email hoặc mật khẩu" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role,
      },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    return res.status(200).json({
      message: "Đăng nhập thành công",
      token,
    });
  } catch (error) {
    return res.status(500).json({ message: "Lỗi server", error: error.message });
  }
};
