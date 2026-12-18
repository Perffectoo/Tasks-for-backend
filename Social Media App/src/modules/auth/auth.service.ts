import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { AppError } from "../../common/utils/globalErrorHandling";
import { HUserDocuemt, IUser } from "../../DB/models/user.model";
import { signUpSchema, confirmEmailSchema,loginSchema } from "./auth.validation";
import { HydratedDocument } from "mongoose";
import { DBRepository } from "../../DB/repositories/db.repository";
import { UserRepository } from "../../DB/repositories/user.repository";
import { SignUpDTO,LoginDTO  } from "./auth.dto";
import userModel from "../../DB/models/user.model";
import { generateHash } from "../../common/security/hash";
import { encrypt } from "../../common/security/encryption";
import { generateOTP } from "../../common/security/otp";
import { emailEvents } from "../../common/events/email.event";
import { compareHash } from "../../common/security/hash";
import { createLoginCredentials } from "../../common/security/token";

class AuthService {
  private readonly _userRepo = new UserRepository(userModel);

  constructor() {}

  signUp = async (req: Request, res: Response, next: NextFunction) => {
    signUpSchema.body.parse(req.body);

    const { username, email, password, gender, phone }: SignUpDTO = req.body;

    const emailExist: HUserDocuemt | null = await this._userRepo.findOne({
      email,
    } as any);

    if (emailExist) {
      throw new AppError("email already exist", 409);
    }

    // Generate OTP
    const otp = generateOTP();

    // Create User
    const user = await this._userRepo.create({
      username,
      email,
      password: await generateHash(password),
      gender,
      phone: await encrypt(phone),

      confirmEmail: false,
      confirmEmailOTP: await generateHash(otp),

      confirmEmailOTPExpires: new Date(Date.now() + 10 * 60 * 1000),
    } as Partial<IUser>);

    // Send confirmation email
    emailEvents.emit("confirmEmail", {
      to: email,
      username,
      otpCode: otp,
    });

    res.status(201).json({
      message: "Account created. Please confirm your email",
    });
  };

  confirmEmail = async (req: Request, res: Response, next: NextFunction) => {
    const { email, otp } = confirmEmailSchema.body.parse(req.body);
    // Find User
    const user = await this._userRepo.findOne(
      { email },
      "+confirmEmailOTP +confirmEmailOTPExpires",
    );

    if (!user) {
      throw new AppError("User not found", 404);
    }

    // Check if email already confirmed
    if (user.confirmEmail) {
      throw new AppError("Email already confirmed", 400);
    }

    // Check OTP existence
    if (!user.confirmEmailOTP) {
      throw new AppError("OTP not found", 400);
    }

    // Check OTP expiration
    if (
      !user.confirmEmailOTPExpires ||
      user.confirmEmailOTPExpires.getTime() <= Date.now()
    ) {
      throw new AppError("OTP expired", 400);
    }

    // Compare OTP
    const isMatch = await compareHash(otp, user.confirmEmailOTP);

    if (!isMatch) {
      throw new AppError("Invalid OTP", 400);
    }

    // Confirm Email
    user.confirmEmail = true;

    // Remove OTP
    user.confirmEmailOTP = undefined;
    user.confirmEmailOTPExpires = undefined;

    await user.save();

    return res.status(200).json({
      message: "Email confirmed successfully",
    });
  };

  login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {


  const { email, password }: LoginDTO =
    loginSchema.body.parse(req.body);


  const user = await this._userRepo.findOne(
    { email },
    "+password"
  );

  if (!user) {
    throw new AppError("Invalid email or password", 401);
  }


  const isMatch = await compareHash(
    password,
    user.password
  );

  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }


  if (!user.confirmEmail) {
    throw new AppError("Please confirm your email first", 403);
  }

  const { accessToken, refreshToken } =
    createLoginCredentials(user);


  return res.status(200).json({
    message: "Login successfully",
    data: {
      accessToken,
      refreshToken,
    },
  });
};
}





export default new AuthService();
