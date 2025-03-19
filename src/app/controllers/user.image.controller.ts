import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as users from '../models/user.image.model';
import path from "path";


const getImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = parseInt(req.params.id, 10);
        if (isNaN(userId)) {
            res.status(400).json({ error: "Bad request. Invalid user ID." });
            return;
        }
        // Get the image filename from the model
        const userImage = await users.getImageByUserId(userId);
        if (!userImage || !userImage.image_filename) {
            res.status(404).json({ error: "Not Found. No user with specified ID, or user has no image" });
            return;
        }
        // Determine the file extension from the image filename
        const extname = path.extname(userImage.image_filename).toLowerCase();
        let mimeType: string;
        switch (extname) {
            case '.png':
                mimeType = 'image/png';
                break;
            case '.jpeg':
                mimeType = 'image/jpeg';
                break;
            case '.gif':
                mimeType = 'image/gif';
                break;
            default:
                res.status(404).json({ error: "Not Found. No user with specified ID, or user has no image" });
                return;
        }
        // Send the image file along with the correct MIME type
        const imagePath = path.join(__dirname, "../../../storage/images", userImage.image_filename);
        res.setHeader('Content-Type', mimeType);
        res.sendFile(imagePath);
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
};

const setImage = async (req: Request, res: Response): Promise<void> => {
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const deleteImage = async (req: Request, res: Response): Promise<void> => {
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {getImage, setImage, deleteImage}