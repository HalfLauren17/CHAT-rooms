import Room from "../models/Room";
import { Request, Response } from "express";

class RoomController {
  static async getActiveRooms(req: Request, res: Response) {
    try {
      const rooms = await Room.findAll({
        where: { isActive: true },
        order: [["createdAt", "desc"]],
        attributes: {
          exclude: ["password"],
        },
      });

      return res.status(200).json({ rooms });
    } catch (error) {
      return res.status(500).json({ message: error });
    }
  }
}

export default RoomController;
