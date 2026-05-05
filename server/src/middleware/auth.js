import asyncHandler from "express-async-handler";
import jwt from "jsonwebtoken";
import { User } from "../models/User.js";
import { httpError } from "../utils/httpError.js";

export const protect = asyncHandler(async (req, _res, next) => {
  const header = req.headers.authorization;

  if (!header?.startsWith("Bearer ")) {
    throw httpError(401, "Authentication token required");
  }

  const token = header.split(" ")[1];
  const decoded = jwt.verify(token, process.env.JWT_SECRET);
  const user = await User.findById(decoded.id).select("-password");

  if (!user) {
    throw httpError(401, "User no longer exists");
  }

  req.user = user;
  next();
});

export function authorize(...roles) {
  return (req, _res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(httpError(403, "You do not have permission for this action"));
    }
    next();
  };
}
