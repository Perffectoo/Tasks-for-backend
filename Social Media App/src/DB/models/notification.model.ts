import {
  model,
  models,
  Schema,
  Types,
  HydratedDocument,
  Model,
} from "mongoose";

export enum NotificationTypeEnum {
  FRIEND_REQUEST = "FRIEND_REQUEST",
  FRIEND_ACCEPTED = "FRIEND_ACCEPTED",
  POST_LIKE = "POST_LIKE",
  POST_COMMENT = "POST_COMMENT",
  COMMENT_REPLY = "COMMENT_REPLY",
}

export interface INotification {
  _id: Types.ObjectId;

  // Who receives the notification
  userId: Types.ObjectId;

  // Who caused the notification
  senderId: Types.ObjectId;

  type: NotificationTypeEnum;
  title: string;
  body: string;

  postId?: Types.ObjectId;
  commentId?: Types.ObjectId;
  requestId?: Types.ObjectId;

  readAt?: Date;
  createdAt: Date;
  updatedAt?: Date;
}

export const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    senderId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    postId: {
      type: Schema.Types.ObjectId,
      ref: "Post",
    },

    commentId: {
      type: Schema.Types.ObjectId,
      ref: "Comment",
    },

    requestId: {
      type: Schema.Types.ObjectId,
      ref: "FriendRequest",
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    body: {
      type: String,
      required: true,
      trim: true,
    },

    readAt: Date,

    type: {
      type: String,
      enum: Object.values(NotificationTypeEnum),
      required: true,
    },
  },
  {
    timestamps: true,
  },
);

export const NotificationModel: Model<INotification> =
  (models.Notification as Model<INotification>) ||
  model<INotification>("Notification", notificationSchema);

export type HNotificationDocument =
  HydratedDocument<INotification>;

export default NotificationModel;