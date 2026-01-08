import RoomController from "../controllers/RoomController";
import verifyToken from "../config/verify-token";
import { Router } from "express";

const router = Router();

router.get("/", RoomController.getActiveRooms);
router.get("/:id", RoomController.getRoomById);
//router.get("/:id/messages", verifyToken, RoomController.getMessagesByRoom);
router.post("/", RoomController.createRoom);
router.post("/:id/auth", RoomController.joinRoom);

export default router;
