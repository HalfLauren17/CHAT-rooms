import { Router } from "express";
import { handleUpload, uploadConfig } from "../config/upload";
import verifyToken from "../config/verify-token";
import { MulterError } from "multer";

const routes = Router();

const upload = uploadConfig.single("file");

routes.post("/uploads", verifyToken, (req, res, next)=> {
    upload(req, res, (err: any) => {
        if(err instanceof MulterError){
            return res.status(400).json({message: err.message});
        } else if(err){
            return res.status(400).json({ message: err.message});
        }
        next();
    });
}, handleUpload);

export default routes;
