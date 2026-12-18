import { sign, Secret, SignOptions } from "jsonwebtoken";
import { verify, JwtPayload } from "jsonwebtoken";
import { RoleEnum } from "../enum/user.enum";
import  { HUserDocuemt } from "../../DB/models/user.model";

import {
  TOKEN_ACCESS_USER_SECRET_KEY,
  TOKEN_REFRESH_USER_SECRET_KEY,
  TOKEN_ACCESS_ADMIN_SECRET_KEY,
  TOKEN_REFRESH_ADMIN_SECRET_KEY,
  ACCESS_EXPIRES,
  REFRESH_EXPIRES,
} from "../../config/config.service";

export const generateToken = ({
  payload,
  secret,
  options,
}: {
  payload: object;
  secret: Secret;
  options: SignOptions;
}): string => {
  return sign(payload, secret, options);
};

export const createLoginCredentials = (
  user: HUserDocuemt
): { accessToken: string; refreshToken: string } => {

  const isAdmin = user.role === RoleEnum.ADMIN;

  const accessSecret = isAdmin
    ? TOKEN_ACCESS_ADMIN_SECRET_KEY
    : TOKEN_ACCESS_USER_SECRET_KEY;

  const refreshSecret = isAdmin
    ? TOKEN_REFRESH_ADMIN_SECRET_KEY
    : TOKEN_REFRESH_USER_SECRET_KEY;

  const accessToken = generateToken({
    payload: { _id: user.id },
    secret: accessSecret,
    options: { expiresIn: ACCESS_EXPIRES },
  });

  const refreshToken = generateToken({
    payload: { _id: user.id },
    secret: refreshSecret,
    options: { expiresIn: REFRESH_EXPIRES },
  });

  return { accessToken, refreshToken };
};


export interface ITokenPayload extends JwtPayload {
  _id: string;
}

export const verifyToken = ({
  token,
  secret,
}: {
  token: string;
  secret: Secret;
}): ITokenPayload => {

  const decodedToken = verify(token, secret, {
    algorithms: ["HS256"],
  });

  if (
    typeof decodedToken === "string" ||
    typeof decodedToken._id !== "string"
  ) {
    throw new Error("Invalid token payload");
  }

  return decodedToken as ITokenPayload;
};