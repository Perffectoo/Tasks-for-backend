import mongoose, {
  HydratedDocument,
  Model,
  Types,
  model,
  models,
} from "mongoose";
import { GenderEnum, RoleEnum } from "../../common/enum/user.enum";
import { hashSync } from "bcryptjs";
import { IUser } from "./user.model";

export interface IPost {
  _id: Types.ObjectId;
  content?: string;
  attachments?: string[];
  createdBy: Types.ObjectId;
  likes?: Types.ObjectId[];
  freezedAt?: Date;

  createdAt: Date;
  updatedAt?: Date;
}
const postSchema = new mongoose.Schema<IPost>(
  {
    content: {
      type: String,
      minLength: 2,
      maxLength: 50000,
      required: function (this: IPost) {
        return !this.attachments?.length;
      },
    },
    attachments: [
      {
        type: String,
      },
    ],
  },
  {
    timestamps: true,
    strictQuery: true,
  },
);
export const PostModel: Model<IPost> =
  (models.Post as Model<IPost>) || model<IPost>("Post", postSchema);

export type HPostDocument = HydratedDocument<IPost>;
