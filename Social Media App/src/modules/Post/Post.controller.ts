import { Router } from "express";
import postService from "./Post.service";

import { authentication } from "../../common/middleware/authentication.middleware";

import { authorization } from "../../common/middleware/authorization.middleware";

import { RoleEnum } from "../../common/enum/user.enum";
import commentService from "../Comments/Comments.service";
import {
  localFileUpload,
  fileValidation,
  validationMagicNumbers,
} from "../../common/multer/local.multer";

const router = Router();

router.post(
  "/create",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  localFileUpload({
    customPath: "Post",
    validation: fileValidation.images,
  }).array("attachments", 5),

  validationMagicNumbers(fileValidation.images),

  postService.createPost,
);

router.patch(
  "/:postId/like",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.toggleLikePost,
);

router.patch(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.updatePost,
);

router.delete(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.deletePost,
);

router.get(
  "/:postId",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  postService.getPost,
);

router.get(
  "/:postId/comment",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  commentService.getComments,
);



export default router;
