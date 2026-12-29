import { EventEmitter } from "node:events";
import { Types } from "mongoose";
import { NotificationTypeEnum } from "../../DB/models/notification.model";
import { sendNotification } from "../firebase/push.service";

export const notificationEvent = new EventEmitter();

interface IActor {
  _id: Types.ObjectId;
  fName: string;
  lName: string;
}

const fullName = (user: IActor): string =>
  `${user.fName} ${user.lName}`.trim();

// Friend Request
notificationEvent.on(
  "friendRequest",
  async (data: {
    to: Types.ObjectId;
    sender: IActor;
    requestId: Types.ObjectId;
  }) => {
    await sendNotification({
      userId: data.to,
      senderId: data.sender._id,
      type: NotificationTypeEnum.FRIEND_REQUEST,
      title: "New Friend Request",
      body: `${fullName(data.sender)} sent you a friend request`,
      requestId: data.requestId,
    });
  },
);

// Friend Accepted
notificationEvent.on(
  "friendAccepted",
  async (data: {
    to: Types.ObjectId;
    sender: IActor;
  }) => {
    await sendNotification({
      userId: data.to,
      senderId: data.sender._id,
      type: NotificationTypeEnum.FRIEND_ACCEPTED,
      title: "Friend Request Accepted",
      body: `${fullName(data.sender)} accepted your friend request`,
    });
  },
);

// Post Like
notificationEvent.on(
  "postLike",
  async (data: {
    to: Types.ObjectId;
    sender: IActor;
    postId: Types.ObjectId;
  }) => {
    await sendNotification({
      userId: data.to,
      senderId: data.sender._id,
      type: NotificationTypeEnum.POST_LIKE,
      title: "New Like",
      body: `${fullName(data.sender)} liked your post`,
      postId: data.postId,
    });
  },
);

// Post Comment
notificationEvent.on(
  "postComment",
  async (data: {
    to: Types.ObjectId;
    sender: IActor;
    postId: Types.ObjectId;
    commentId: Types.ObjectId;
    content: string;
  }) => {
    await sendNotification({
      userId: data.to,
      senderId: data.sender._id,
      type: NotificationTypeEnum.POST_COMMENT,
      title: "New Comment",
      body: `${fullName(data.sender)} commented: ${data.content.slice(0, 80)}`,
      postId: data.postId,
      commentId: data.commentId,
    });
  },
);

// Comment Reply
notificationEvent.on(
  "commentReply",
  async (data: {
    to: Types.ObjectId;
    sender: IActor;
    postId: Types.ObjectId;
    commentId: Types.ObjectId;
    content: string;
  }) => {
    await sendNotification({
      userId: data.to,
      senderId: data.sender._id,
      type: NotificationTypeEnum.COMMENT_REPLY,
      title: "New Reply",
      body: `${fullName(data.sender)} replied: ${data.content.slice(0, 80)}`,
      postId: data.postId,
      commentId: data.commentId,
    });
  },
);