import RoomController from "../controllers/RoomController";
import { Router } from "express";

const router = Router();

router.get("/", RoomController.getActiveRooms);
//router.get("/:id");
//router.get("/:id/messages");
router.post("/", RoomController.createRoom);
//router.post("/:id/auth");

export default router;