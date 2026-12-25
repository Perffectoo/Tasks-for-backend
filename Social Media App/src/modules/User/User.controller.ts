import { Router } from "express";
import UserService from "./User.service";
import { cloudFileUpload, fileValidation, StorageEnum } from "../../common/multer/cloud.multer";
import { authorization } from "../../common/middleware/authorization.middleware";
import { authentication } from "../../common/middleware/authentication.middleware";
import { RoleEnum } from "../../common/enum/user.enum";

const router: Router = Router();

router.post("/friend-request/:userId", UserService.sendFriendRequest);
router.patch(
  "/friend-request/:requestId/accept",
  UserService.acceptFriendRequest,
);

router.delete(
  "/friend-request/:requestId/reject",
  UserService.rejectFriendRequest,
);

router.get("/friend-request", UserService.listFriendRequest);

router.patch("/remove-friend/:userId", UserService.removeFriend);
router.patch("/block-user/:userId", UserService.blockUser);
router.patch("/unblock-user/:userId", UserService.unblockUser);
router.post(
  "/profile-image",

  authentication,

  authorization(RoleEnum.USER, RoleEnum.ADMIN),

  cloudFileUpload({
    validation: fileValidation.images,
    storageApproch: StorageEnum.MEMORY,
  }).single("image"),

  UserService.profileImage,
);
router.patch(
  "/cover-image",

  authentication,

  authorization(RoleEnum.USER),

  cloudFileUpload({
    validation: fileValidation.images,
    storageApproch: StorageEnum.MEMORY,
    maxFileSize: 6,
  }).array("attachments", 5),

  UserService.coverImages,
);
export default router;
