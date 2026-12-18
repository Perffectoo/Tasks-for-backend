import { Router } from "express";
import authService from "./auth.service";
import { Validation } from "../../common/middleware/validation";

import {
  confirmEmailSchema,
  loginSchema,
  signUpSchema,
} from "./auth.validation";

const router = Router();

router.post("/signup", Validation(signUpSchema), authService.signUp);

router.patch(
  "/confirm-email",
  Validation(confirmEmailSchema),
  authService.confirmEmail,
);

router.post("/login", Validation(loginSchema), authService.login);

export default router;
  