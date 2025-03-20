import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as users from '../models/user.model';
import path from "path";
import fs from "fs";
import * as gamesImage from "../models/game.image.model";


const getImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        // Get the image filename from the model
        const gameImage = await gamesImage.getImageByGameId(gameId);
        if (!gameImage || !gameImage.image_filename) {
            res.status(404).json({ error: "No game with id or Game has no image" });
            return;
        }
        // Determine the file extension from the image filename
        const extname = path.extname(gameImage.image_filename).toLowerCase();
        let mimeType: string;
        switch (extname) {
            case '.png':
                mimeType = 'image/png';
                break;
            case '.jpeg':
            case '.jpg':
                mimeType = 'image/jpeg';
                break;
            case '.gif':
                mimeType = 'image/gif';
                break;
            default:
                res.status(400).json({ error: "Bad Request." });
                return;
        }
        // Send the image file
        const imagePath = path.join(__dirname, "../../../storage/images", gameImage.image_filename);
        res.setHeader('Content-Type', mimeType);
        res.sendFile(imagePath);
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
};

const setImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const gameId = parseInt(req.params.id, 10);
        // const authToken = req.header("X-Authorization");
        // const contentType = req.header("Content-Type");
        // const rawImageData = req.body;
        // if (isNaN(gameId)) {
        //     res.status(404).json({ error: "Not found. No such user with ID given" });
        //     return;
        // }
        // if (!authToken) {
        //     res.status(401).json({ error: "Unauthorized" });
        //     return;
        // }
        // const user = await users.getUserByAuthToken(authToken);
        // if (!user || user.id !== gameId) {
        //     res.status(403).json({ error: "Can not change another user's profile photo" });
        //     return;
        // }
        // // Determine the file extension from the image filename
        // let mimeType: string;
        // let fileExtension: string;
        // switch (contentType) {
        //     case 'image/png':
        //         mimeType = 'image/png';
        //         fileExtension = '.png';
        //         break;
        //     case 'image/jpeg':
        //         mimeType = 'image/jpeg';
        //         fileExtension = '.jpg';
        //         break;
        //     case 'image/jpg':
        //         mimeType = 'image/jpeg';
        //         fileExtension = '.jpg';
        //         break;
        //     case 'image/gif':
        //         mimeType = 'image/gif';
        //         fileExtension = '.gif';
        //         break;
        //     default:
        //         res.status(400).json({ error: "Bad Request. Invalid image supplied (possibly incorrect file type)" });
        //         return;
        // }
        // // Generate a filename based on userId or some unique identifier
        // const imageFilename = `user_${userId}${fileExtension}`;
        // // Save the raw image data to a file
        // const uploadDir = path.join(__dirname, 'uploads');
        // const filePath = path.join(uploadDir, imageFilename);
        // if (!fs.existsSync(uploadDir)) {
        //     fs.mkdirSync(uploadDir);
        // }
        // fs.writeFileSync(filePath, rawImageData);
        // const userImage = await usersImage.getImageByUserId(userId);
        // if (userImage !== null) {
        //     // User already has an image, so update the image filename
        //     await usersImage.setImage(userId, imageFilename); // Save only the filename in the DB
        //     res.status(200).json({ message: "OK. Image updated", "Content-Type": contentType });
        // } else {
        //     // User does not have an image, so set the new image filename
        //     await usersImage.setImage(userId, imageFilename); // Save only the filename in the DB
        //     res.status(201).json({ message: "Created. New image created", "Content-Type": contentType });
        // }
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
};

export {getImage, setImage};