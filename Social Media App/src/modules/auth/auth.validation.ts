import * as z from "zod";
import { GenderEnum } from "../../common/enum/user.enum.js";

export const signUpSchema = {
  body: z
    .strictObject({
      username: z.string().trim().min(7).max(41),
      email: z.string().email(),
      password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d).{8,}$/),
      cPassword: z.string(),
      gender: z.enum(GenderEnum).optional(),
      phone: z.string(),
    })
    .refine(
      (data) => data.password === data.cPassword,
      {
        message: "Password and confirm password must match",
        path: ["cPassword"],
      },
    ),
};

export const confirmEmailSchema = {
  body: z.object({
    email: z.string().email(),
    otp: z.string().regex(/^\d{6}$/, "Invalid OTP"),
  }),
};

export const loginSchema = {
  body: z.object({
    email: z.string().email(),
    password: z.string().min(1),
  }),
};