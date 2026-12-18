import * as z from "zod";
import { loginSchema, signUpSchema } from "./auth.validation";

export type SignUpDTO = z.infer<typeof signUpSchema.body>;
export type LoginDTO = z.infer<typeof loginSchema.body>;