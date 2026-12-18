import { Request, Response, NextFunction } from "express";
import { AppError } from "../utils/globalErrorHandling";
import { RoleEnum } from "../enum/user.enum";

export const authorization = (...roles: RoleEnum[]) => {
  return (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (!req.user.role || !roles.includes(req.user.role)) {
      throw new AppError("Access denied", 403);
    }

    next();
  };
};