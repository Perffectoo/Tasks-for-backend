import express, {
  type NextFunction,
  type Request,
  type Response,
} from "express";
import { AppError } from "../../common/utils/globalErrorHandling";
import userModel, { IUser } from "../../DB/models/user.model";
import { signUpSchema } from "./auth.validation";
import { HydratedDocument } from "mongoose";
import { DBRepository } from "../../DB/repositories/db.repository";
import { UserRepository } from "../../DB/repositories/user.repository";

class AuthService {

  private readonly _userRepo = new UserRepository()

    constructor() {
      
    }


signUp = async (req: Request, res: Response, next: NextFunction) => {

  signUpSchema.body.parse(req.body)
  
  const { email, fName, lName, password, gender, phone }: IUser = req.body

  const emailExist = await this._userRepo.findOne({ email } as any)
  if (emailExist) throw new AppError("email already exist", 409)
  const user = await this._userRepo.create({
    email,
    fName,
    lName,
    password,
    gender,
    phone
  } as Partial<IUser>)

  res.status(200).json({ message: "done", user })
}


}

export default new AuthService();