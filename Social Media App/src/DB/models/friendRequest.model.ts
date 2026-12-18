import mongoose, { HydratedDocument } from "mongoose";

export interface IFriendRequest {
  _id: mongoose.Types.ObjectId;
  sendTo: mongoose.Types.ObjectId;
  sendBy: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt?: Date;
}

const friendRequestSchema = new mongoose.Schema<IFriendRequest>(
  {
    sendTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    sendBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
  {
    timestamps: true,
    strictQuery: true,
  },
);

export type HFriendRequestDocument = HydratedDocument<IFriendRequest>;
const friendRequestModel =
  (mongoose.models.FriendRequest as mongoose.Model<IFriendRequest>) ||
  mongoose.model<IFriendRequest>("FriendRequest", friendRequestSchema);

export default friendRequestModel;