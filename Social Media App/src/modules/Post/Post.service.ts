import type { Request, Response } from "express";
import { AppError } from "../../common/utils/globalErrorHandling";
import { PostModel } from "../../DB/models/post.model";

class PostService {
  createPost = async (req: Request, res: Response): Promise<Response> => {
    const { content } = req.body;

    const files = req.files as Express.Multer.File[] | undefined;

    if (!req.user) {
      throw new AppError("Unauthorized", 401);
    }

    if (!content?.trim() && !files?.length) {
      throw new AppError("Post must have content or attachments", 400);
    }

    const post = await PostModel.create({
      ...(content && { content: content.trim() }),

      ...(files?.length && {
        attachments: files.map((file) => file.finalPath ?? file.path),
      }),

      createdBy: req.user._id,
    });

    return res.status(201).json({
      message: "Post Created Successfully",
      data: { post },
    });
  };

  toggleLikePost = async (req: Request, res: Response): Promise<Response> => {
    const { postId } = req.params as { postId: string };
    const userId = req.user!._id;

    const post = await PostModel.findOne({
      _id: postId,
      freezedAt: { $exists: false },
    });
    if (!post) throw new AppError("Post not found", 404);

    const alreadyLiked = post.likes?.some((id) => id.equals(userId));
    console.log(alreadyLiked);

    const updatedPost = await PostModel.findByIdAndUpdate(
      postId,
      alreadyLiked
        ? { $pull: { likes: userId } }
        : { $addToSet: { likes: userId } },
      { new: true },
    );

    return res.status(201).json({
      message: alreadyLiked
        ? "Post unliked successfully"
        : "Post liked successfully",
      data: { post },
    });
  };

  updatePost = async (req: Request, res: Response): Promise<Response> => {
    const { postId } = req.params as { postId: string };
    const userId = req.user!._id;
    const { content } = req.body;

    const updatedPost = await PostModel.findOneAndUpdate(
      { _id: postId, createdBy: userId },
      { content },
      { new: true },
    );

    return res.status(200).json({
      message: "Post Updated Successfully",
      data: { updatedPost },
    });
  };

  deletePost = async (req: Request, res: Response): Promise<Response> => {
    const { postId } = req.params as { postId: string };

    const post = await PostModel.findOneAndDelete({
      _id: postId,
      createdBy: req.user!._id,
    });
    if (!post)
      throw new AppError("post not found or you are not the author", 403);

    return res.status(200).json({
      message: "Post Deleted Successfully",
      data: { post },
    });
  };

  getPost = async (req: Request, res: Response): Promise<Response> => {
    const { postId } = req.params as { postId: string };
    const post = await PostModel.findById({
      _id: postId,
      freezedAt: { $exists: false },
    }).populate("createdBy", "username email profileImage");
    
    if (!post) throw new AppError("Post not found", 404);
    return res.status(200).json({
      message: "Post Fetched Successfully",
      data: { post: await PostModel.findById(postId) },
    });
  };
}

export default new PostService();
