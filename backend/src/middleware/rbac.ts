import { Response, NextFunction } from "express";
import { AuthRequest } from "./auth";
import { AppError } from "./errorHandler";

export function authorize(...roles: string[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction) => {
    if (!req.user) {
      return next(new AppError(401, "Not authenticated"));
    }

    if (!roles.includes(req.user.role)) {
      return next(
        new AppError(403, "You do not have permission to perform this action"),
      );
    }

    return next();
  };
}
