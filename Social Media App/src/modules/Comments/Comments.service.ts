    import type { Request, Response } from "express";
    import { Types } from "mongoose";

    import commentModel from "../../DB/models/comment.model";
    import { PostModel } from "../../DB/models/post.model";
    import { AppError } from "../../common/utils/globalErrorHandling";

    class CommentService {

    // Create Comment or Reply
    createComment = async (req: Request, res: Response) => {
        const { postId } = req.params as { postId: string };
        const { content, parentId } = req.body;

        const post = await PostModel.findById(postId);

        if (!post)
        throw new AppError("Post not found", 404);

        // Reply
        if (parentId) {
        const parent = await commentModel.findOne({
            _id: parentId,
            postId,
        });

        if (!parent)
            throw new AppError("Parent comment not found", 404);
        }

        const comment = await commentModel.create({
        postId: new Types.ObjectId(postId),
        ...(parentId && {
            parentId: new Types.ObjectId(parentId),
        }),
        content,
        createdBy: req.user!._id,
        });

        return res.status(201).json({
        message: "Comment created successfully",
        comment,
        });
    };

    // Get All Comments
    getComments = async (req: Request, res: Response) => {
        const { postId } = req.params as { postId: string };

        const post = await PostModel.findById(postId);

        if (!post)
        throw new AppError("Post not found", 404);

        const comments = await commentModel
        .find({ postId })
        .populate("createdBy", "fName lName profileImage")
        .sort({ createdAt: -1 });

        return res.status(200).json({
        message: "Comments retrieved successfully",
        comments,
        });
    };
    }

    export default new CommentService();