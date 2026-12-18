import { Request, Response, NextFunction } from "express";
import { isValidObjectId } from "mongoose";
import { AppError } from "../utils/globalErrorHandling";
import { UserRepository } from "../../DB/repositories/user.repository";
import { verifyToken, ITokenPayload } from "../security/token";
import { RoleEnum } from "../enum/user.enum";

import {
  TOKEN_ACCESS_USER_SECRET_KEY,
  TOKEN_ACCESS_ADMIN_SECRET_KEY,
} from "../../config/config.service";

const userRepo = new UserRepository();

export const authentication = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authorization = req.headers.authorization;

  if (!authorization) {
    throw new AppError("Token is required", 401);
  }

  const match = /^Bearer ([^\s]+)$/i.exec(authorization);
  const token = match?.[1];

  if (!token) {
    throw new AppError("Invalid authorization format", 401);
  }

  let decodedToken: ITokenPayload;
  let isAdminToken = false;

  try {
    decodedToken = verifyToken({
      token,
      secret: TOKEN_ACCESS_USER_SECRET_KEY,
    });
  } catch {
    try {
      decodedToken = verifyToken({
        token,
        secret: TOKEN_ACCESS_ADMIN_SECRET_KEY,
      });

      isAdminToken = true;
    } catch {
      throw new AppError("Invalid or expired token", 401);
    }
  }

  if (!isValidObjectId(decodedToken._id)) {
    throw new AppError("Invalid user ID", 401);
  }

  const user = await userRepo.findById(
    decodedToken._id,
    "-password -confirmEmailOTP -confirmEmailOTPExpires -resetPasswordOTP"
  );

  if (!user || user.isDeleted) {
    throw new AppError("Unauthorized", 401);
  }

  if (!user.confirmEmail) {
    throw new AppError("Email not confirmed", 403);
  }

  const expectedRole = isAdminToken
    ? RoleEnum.ADMIN
    : RoleEnum.USER;

  if (user.role !== expectedRole) {
    throw new AppError("Token role mismatch", 401);
  }

  req.user = user;

  next();
};