import {Router} from 'express';
import AS from './auth.service';
import { Validation } from '../../common/middleware/validation';
import { signUpSchema } from './auth.validation';

const authRouter = Router();

authRouter.post("/signup",Validation(signUpSchema), AS.signUp);

export default authRouter;