import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as gameAction from '../models/game.action.model';
import * as users from '../models/user.model';
import {validate} from "../services/validator";
import * as schemas from "../resources/schemas.json";
import {addWishlist, getWishlist, removeWishlist} from "../models/game.action.model";


const addGameToWishlist = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        const game = await gameAction.getOneGame(gameId);
        if (!game[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        const owned = await gameAction.getOwned(gameId, user.id);
        if (owned) {
            res.status(403).json({ error: "Forbidden. Can not wishlist a game you have marked as owned" });
            return;
        }
        if (game[0].creator_id === user.id) {
            res.status(403).json({ error: "Forbidden. Can not wishlist a game you created" });
            return;
        }
        await gameAction.addWishlist(gameId, user.id);
        res.status(200).send({message: "OK"});
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const removeGameFromWishlist = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        const game = await gameAction.getOneGame(gameId);
        if (!game[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        const wishlist = await gameAction.getWishlist(gameId, user.id);
        if (!wishlist) {
            res.status(403).json({ error: "Forbidden. Can not unwishlist a game you do not currently wishlist" });
            return;
        }
        await gameAction.removeWishlist(gameId, user.id);
        res.status(200).send({message: "OK"});
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const addGameToOwned = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        const game = await gameAction.getOneGame(gameId);
        if (!game[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        const wishlist = await gameAction.getWishlist(gameId, user.id);
        if (wishlist) {
            await gameAction.removeWishlist(gameId, user.id);
        }
        if (game[0].creator_id === user.id) {
            res.status(403).json({ error: "Forbidden. Can not mark a game you created as owned" });
            return;
        }
        await gameAction.addOwned(gameId, user.id);
        res.status(200).send({message: "OK"});
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const removeGameFromOwned = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        const game = await gameAction.getOneGame(gameId);
        if (!game[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        const owned = await gameAction.getOwned(gameId, user.id);
        if (!owned) {
            res.status(403).json({ error: "Forbidden. Can not unmark a game you do not currently own" });
            return;
        }
        await gameAction.removeOwned(gameId, user.id);
        res.status(200).send({message: "OK"});
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {addGameToWishlist, removeGameFromWishlist, addGameToOwned, removeGameFromOwned};