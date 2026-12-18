import { Router } from "express";
import UserService from "./User.service";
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

export default router;
