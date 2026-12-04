import mongoose, { HydratedDocument } from "mongoose";
import { GenderEnum, RoleEnum } from "../../common/enum/user.enum";
import { hashSync } from "bcryptjs";

export interface IUser {
  fName: string;
  lName: string;
  email: string;
  password: string;
  gender?: GenderEnum;
  role?: RoleEnum;
  isConfirmed?: boolean;
  isDeleted?: boolean;
  phone?: string;
  profileImage?: string;
}

const userScheme = new mongoose.Schema<IUser>(
  {
    fName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    lName: {
      type: String,
      trim: true,
      minLength: 3,
      maxLength: 20,
      required: true,
    },
    email: { type: String, trim: true, unique: true, required: true },
    password: { type: String, trim: true, required: true },
    gender: {
      type: String,
      enum: [GenderEnum.female, GenderEnum.male],
      default: GenderEnum.male,
    },
    role: {
      type: String,
      enum: [RoleEnum.user, RoleEnum.admin],
      default: RoleEnum.user,
    },
    phone: String,
    profileImage: String,
    isConfirmed: Boolean,
    isDeleted: Boolean
  },
  {
    timestamps: true,
    strictQuery: true,
  },
);

userScheme.pre(
  "save",
  async function (this: HydratedDocument<IUser> & { is_new: Boolean }) {
    console.log("========== pre save hook==========");
    console.log(this.isNew);
    this.is_new = this.isNew;
    if (this.modifiedPaths().includes("password")) {
      this.password = hashSync(this.password, 12);
    }
  },
);

userScheme.post("save", async function () {
  console.log("========== post save hook==========");
  const that = this as HydratedDocument<IUser> & { is_new: Boolean };
  console.log(that.is_new); //false

  if (that.is_new) {
    console.log("send otp");
  }
});

const userModel =
  mongoose.models.User || mongoose.model<IUser>("User", userScheme);
export default userModel;
