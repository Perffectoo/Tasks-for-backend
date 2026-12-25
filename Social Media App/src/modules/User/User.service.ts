import type { Request, Response } from "express";
import { AppError } from "../../common/utils/globalErrorHandling";
import userModel from "../../DB/models/user.model";
import friendRequestModel from "../../DB/models/friendRequest.model";
import { Types } from "mongoose";
import {
  createPresignedURL,
  uploadFile,
  uploadFiles,
} from "../../common/multer/s3.config";

class UserService {
  sendFriendRequest = async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const senderId = req.user!._id;

    if (userId === senderId.toString())
      throw new AppError("you cannot add yourself");

    const target = await userModel.findById(userId);
    if (!target) throw new AppError("user not found");

    if (target.blockedUsers?.some((id: any) => id.equals(senderId))) {
      throw new AppError("cannot send request");
    }

    if (target.friends?.some((id: any) => id.equals(senderId))) {
      throw new AppError("you are already friends");
    }

    const existingRequest = await friendRequestModel.findOne({
      $or: [
        { sendTo: userId, sendBy: senderId },
        { sendTo: senderId, sendBy: userId },
      ],
    });
    if (existingRequest) {
      throw new AppError("request already sent");
    }
    const friendRequest = await friendRequestModel.create({
      sendTo: userId,
      sendBy: senderId,
    });

    return res.status(201).json({
      message: "friend request sent",
      friendRequest,
    });
  };

  acceptFriendRequest = async (req: Request, res: Response) => {
    const { requestId } = req.params as { requestId: string };

    const friendRequest = await friendRequestModel.findOneAndDelete({
      _id: requestId,
      sendTo: req.user!._id,
    });
    if (!friendRequest) throw new AppError("Friend request not found");

    await Promise.all([
      userModel.updateOne(
        { _id: friendRequest.sendBy },
        { $addToSet: { friends: friendRequest.sendTo } },
      ),
      userModel.updateOne(
        { _id: friendRequest.sendTo },
        { $addToSet: { friends: friendRequest.sendBy } },
      ),
    ]);

    return res.status(201).json({ message: "friend request accepted" });
  };

  rejectFriendRequest = async (req: Request, res: Response) => {
    const { requestId } = req.params as { requestId: string };

    const friendRequest = await friendRequestModel.findOneAndDelete({
      _id: requestId,
      $or: [{ sendTo: req.user!._id }, { sendBy: req.user!._id }],
    });

    if (!friendRequest) throw new AppError("Friend request not found", 404);

    return res.status(200).json({
      message: "Friend Request Removed",
    });
  };

  listFriendRequest = async (req: Request, res: Response) => {
    const request = await friendRequestModel
      .find({
        sendTo: req.user!._id,
      })
      .populate("sentBy", "firstName , lastName");

    return res.status(200).json({ message: "Success", data: { request } });
  };

  removeFriend = async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const myId = req.user!._id;

    await Promise.all([
      userModel.updateOne({ _id: myId }, { $pull: { friends: userId } }),
      userModel.updateOne({ _id: userId }, { $pull: { friends: myId } }),
    ]);

    return res.status(200).json({ message: "Friend Removed Successful" });
  };

  blockUser = async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const myId = req.user!._id;
    if (userId === myId.toString())
      throw new AppError("you cannot block yourself");
    const target = await userModel.findById(userId);
    if (!target) throw new AppError("user not found");
    await Promise.all([
      userModel.updateOne(
        { _id: myId },
        {
          $addToSet: { blockedUsers: new Types.ObjectId(userId) },
          $pull: { friends: new Types.ObjectId(userId) },
        },
      ),
      userModel.updateOne({ _id: userId }, { $pull: { friends: myId } }),
      friendRequestModel.deleteMany({
        $or: [
          { sentBy: myId, sentTo: userId },
          { sentBy: userId, sentTo: myId },
        ],
      }),
    ]);

    return res.status(200).json({ message: "User Blocked Successful" });
  };

  unblockUser = async (req: Request, res: Response) => {
    const { userId } = req.params as { userId: string };
    const myId = req.user!._id;

    await userModel.updateOne({ _id: myId }, { $pull: { blocked: userId } });

    return res.status(200).json({ message: "User Unblocked Successful" });
  };

  profileImage = async (req: Request, res: Response): Promise<Response> => {

    const {
      ContentType,
      originalname,
    }: {
      ContentType: string;
      originalname: string;
    } = req.body;

    const { url, key } = await createPresignedURL({
      ContentType,
      originalname,
      path: `users/${req.user!._id}`,
    });

    return res.status(200).json({
      message: "Presigned URL generated successfully",
      url,
      key,
    });
  };
  coverImages = async (req: Request, res: Response): Promise<Response> => {
    const files = req.files as Express.Multer.File[];

    if (!files?.length) {
      throw new AppError("Images are required", 400);
    }

    const urls = await uploadFiles({
      files,
      path: `users/${req.user!._id}/cover`,
    });

    await userModel.updateOne(
      { _id: req.user!._id },
      { $set: { coverImages: urls } },
    );

    return res.status(200).json({
      message: "Cover images uploaded successfully",
      urls,
    });
  };
}
export default new UserService();
