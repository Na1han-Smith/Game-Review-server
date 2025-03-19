import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as users from '../models/user.model';
import * as usersImage from '../models/user.image.model';
import * as fileType from 'file-type';
import path from "path";
import fs from 'fs';
import {getImageByUserId} from "../models/user.image.model";

const getImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = parseInt(req.params.id, 10);
        if (isNaN(userId)) {
            res.status(400).json({ error: "Bad request. Invalid user ID." });
            return;
        }
        // Get the image filename from the model
        const userImage = await usersImage.getImageByUserId(userId);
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
        // Send the image file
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
        const userId = parseInt(req.params.id, 10);
        const authToken = req.header("X-Authorization");
        const user = await users.getUserByAuthToken(authToken);
        if (user.id !== userId) {
            res.status(403).json({ error: "Forbidden. You can only update your own profile photo." });
            return;
        }

        const imageBuffer = req.body;

        if (!imageBuffer || !Buffer.isBuffer(imageBuffer)) {
            res.status(400).json({ error: "Bad Request. Invalid image supplied (possibly incorrect file type)" });
            return;
        }

        // Generate a filename for the image based on userId and timestamp
        const contentType = req.get('Content-Type') || '';
        const imageExtension = contentType.includes('png') ? '.png' : contentType.includes('jpeg') || contentType.includes('jpg') ? '.jpg' : contentType.includes('gif') ? '.gif' : '.jpg';
        const imageFilename = `${userId}_${Date.now()}${imageExtension}`;
        const imagePath = path.join(__dirname, "../../../storage/images", imageFilename);

        // Save the image file to the filesystem
        fs.writeFileSync(imagePath, imageBuffer);

        // If a profile image already exists, replace it
        const result = await usersImage.updateImageByUserId(userId, imageFilename);
        if (result.affectedRows === 0) {
            res.status(500).json({ error: "Failed to update user record" });
            return;
        }

        // If there was no existing profile image, it's a new creation
        const statusCode = user ? 200 : 201;

        res.status(statusCode).json({ message: statusCode === 200 ? "OK. Image updated successfully" : "Created. Image uploaded successfully" });
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
};


const deleteImage = async (req: Request, res: Response): Promise<void> => {
    try {
        const userId = parseInt(req.params.id, 10);
        if (isNaN(userId)) {
            res.status(400).json({ error: "Bad Request" });
            return;
        }
        // Get the image filename from the model
        const userImage = await usersImage.getImageByUserId(userId);
        if (!userImage || !userImage.image_filename) {
            res.status(404).json({ error: "Not Found. No such user with ID given" });
            return;
        }
        const authToken = req.header("X-Authorization");
        if (!authToken) {
            res.status(401).json({error: "Unauthorized"});
            return;
        }
        // Can not delete another user's image
        const user = await users.getUserByAuthToken(authToken);
        if (!user || user.id !== userId) {
            res.status(403).json({ error: "Can not delete another user's profile photo" });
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
            case '.jpg':
                mimeType = 'image/jpeg';
                break;
            case '.gif':
                mimeType = 'image/gif';
                break;
            default:
                res.status(404).json({ error: "Not Found. No user with specified ID, or user has no image" });
                return;
        }
        const imagePath = path.join(__dirname, "../../../storage/images", userImage.image_filename);
        if (!fs.existsSync(imagePath)) {
            res.status(404).json({ error: "Image not found" });
            return;
        }
        // Delete the image file
        fs.unlink(imagePath, async (err) => {
            if (err) {
                Logger.error(err);
                res.status(500).send("Internal Server Error");
                return;
            }

            // Update database to remove the image filename
            const result = await usersImage.removeImageByUserId(userId);
            res.status(200).json({ message: "OK" });
        });
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
};

export {getImage, setImage, deleteImage}