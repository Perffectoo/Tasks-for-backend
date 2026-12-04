import * as z from "zod";
import { GenderEnum } from "../../common/enum/user.enum.js";

export const signUpSchema = {
  body: z
    .strictObject({
      fName: z.string().min(3).max(20).trim(),
      lName: z.string().min(3).max(20).trim(),
      email: z.string().email(),
      password: z.string().regex(/^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/),
      cPassword: z.string(),
      gender: z.enum(GenderEnum).optional(),
      phone: z.string(),
    })
    .refine(
      (data) => {
        return data.password == data.cPassword;
      },
      {
        message: "Password and confirm password must match",
      },
    ),
};
