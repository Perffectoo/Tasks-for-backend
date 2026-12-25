import { Router } from "express";
import postService from "./Post.service";

import { authentication } from "../../common/middleware/authentication.middleware";
import { authorization } from "../../common/middleware/authorization.middleware";
import { RoleEnum } from "../../common/enum/user.enum";

import commentService from "../Comments/Comments.service";

import {
  fileValidation,
  StorageEnum,
  cloudFileUpload,
} from "../../common/multer/cloud.multer";

const router = Router();

// Create Post
router.post(
  "/create",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  cloudFileUpload({
  validation: [...fileValidation.images],
  storageApproch: StorageEnum.MEMORY,
  maxFileSize: 3,
}).array("attachments", 5),
  postService.createPost,
);

// Like Post
router.patch(
  "/:postId/like",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.toggleLikePost,
);

// Update Post
router.patch(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.updatePost,
);

// Delete Post
router.delete(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.deletePost,
);

// Get Post
router.get(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.getPost,
);

// Get Comments
router.get(
  "/:postId/comment",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  commentService.getComments,
);

export default router;