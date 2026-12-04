import { ProjectionType } from "mongoose"
import type { Model, PopulateOptions } from "mongoose"
import { QueryFilter, QueryOptions } from "mongoose"
import { DBRepository } from "../../DB/repositories/db.repository"
import userModel, { IUser } from './../models/user.model';

export class UserRepository extends DBRepository<IUser> {

  constructor(public readonly model: Model<IUser> = userModel) {
    super(model)
  }

  createUser = async (data: Partial<IUser>) => {
    return await this.model.create([data])
  }

}