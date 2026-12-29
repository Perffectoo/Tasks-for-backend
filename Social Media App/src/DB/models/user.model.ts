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
  address?: string;
  resetPasswordOTP?: string;
  createdAt: Date;
  updatedAt?: Date;
  confirmEmail?: boolean;
  confirmEmailOTP?: string | undefined;
  confirmEmailOTPExpires?: Date | undefined;

  friends?: mongoose.Types.ObjectId[];
  blockedUsers?: mongoose.Types.ObjectId[];
  deviceTokens?: string[];
  notificationEnabled?: boolean;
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
    email: {
      type: String,
      trim: true,
      unique: true,
      required: true,
    },
    password: {
      type: String,
      trim: true,
      required: true,
    },
    gender: {
      type: String,
      enum: [GenderEnum.female, GenderEnum.male],
      default: GenderEnum.male,
    },
    role: {
      type: String,
      enum: [RoleEnum.USER, RoleEnum.ADMIN],
      default: RoleEnum.USER,
    },

    friends: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],

    blockedUsers: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
      },
    ],
deviceTokens: [
      {
        type: String, 
      },
    ],
    notificationEnabled: {
      type: Boolean,
      default: true,
    },
    phone: String,
    address: String,
    resetPasswordOTP: String,
    profileImage: String,
    isConfirmed: Boolean,
    isDeleted: Boolean,
    confirmEmail: Boolean,
    confirmEmailOTP: String,
    confirmEmailOTPExpires: Date,
  },
  {
    timestamps: true,
    strictQuery: true,
  },
);

export type HUserDocuemt = HydratedDocument<IUser>;

userScheme.pre(
  "save",
  async function (this: HydratedDocument<IUser> & { is_new: boolean }) {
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

  const that = this as HydratedDocument<IUser> & {
    is_new: boolean;
  };

  console.log(that.is_new);

  if (that.is_new) {
    console.log("send otp");
  }
});

userScheme
  .virtual("username")
  .set(function (value: string) {
    const [fName, lName] = value.split(" ");
    this.set({ fName, lName });
  })
  .get(function () {
    return `${this.fName} ${this.lName}`;
  });

const userModel =
  (mongoose.models.User as mongoose.Model<IUser>) ||
  mongoose.model<IUser>("User", userScheme);

export default userModel;
