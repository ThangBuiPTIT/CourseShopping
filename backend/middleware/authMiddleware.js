import verifyToken from "./verifyToken.js";

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ message: "Bạn không có quyền truy cập tài nguyên này" });
  }

  return next();
};

export default verifyToken;