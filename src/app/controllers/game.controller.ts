import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as game from '../models/game.model';
import * as users from "../models/user.model";
import {validate} from "../services/validator";
import * as schemas from "../resources/schemas.json";
import {getGameInfo} from "../models/game.model";


const getAllGames = async(req: Request, res: Response): Promise<void> => {
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const getGame = async(req: Request, res: Response): Promise<void> => {
    try {
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({error: "Bad request."});
            return;
        }
        const getOneGame = await game.getGame(gameId);
        if (!getOneGame[0]) {
            res.status(404).json({error: "Not Found. No game with id"});
            return;
        }
        const gameInfo = await game.getGameInfo(gameId);
        res.status(200).send(gameInfo);
        return;
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const addGame = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const validation = await validate(schemas.game_post, req.body);
        if (!authToken || authToken === "NOT_AN_AUTH_TOKEN") {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        if (validation !== true) {
            res.status(400).json({ error: "Bad Request." });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        const { title, description, genreId, price, platformIds } = req.body;
        Logger.info("platforms: " + platformIds);
        const existingTitle = await game.getGameByTitle(title);
        const existingGenre = await game.getGameByGenre(genreId);
        if (existingTitle) {
            res.status(403).json({ error: "Forbidden. Game title already exists" });
            return;
        }
        if (!existingGenre) {
            res.status(403).json({ error: "Forbidden. Genre must already exists" });
            return;
        }
        for (const platform of platformIds) {
            const gameForPlatform = await game.getGameForPlatform(platform);
            Logger.info("gameForPlatform: " + gameForPlatform)
            if (!gameForPlatform) {
                res.status(400).json({error: "Platforms must exists"});
                return;
            }
        }
        const gameId = await game.newGame(user.id, title, description, price, genreId);
        await game.newPlatformIds(gameId, platformIds);
        res.status(201).send({gameId});
        return;
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const editGame = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        const user = await users.getUserByAuthToken(authToken);
        const validation = await validate(schemas.game_patch, req.body);
        if (validation !== true) {
            res.status(400).json({ error: "Bad Request." });
            return;
        }
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        const gameToUpdate = await game.getGame(gameId);
        if (!gameToUpdate[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        if (gameToUpdate[0].creator_id !== user.id) {
            res.status(403).json({ error: "Forbidden. Only the creator of a game may change it" });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const { title, description, genreId, price, platforms } = req.body;
        const existingTitle = await game.getGameByTitle(title);
        if (existingTitle) {
            res.status(403).json({ error: "Game title already exists" });
            return;
        }
        await game.setGame(gameId, title, description, price, genreId);
        await game.setPlatformIds(gameId, platforms)
        res.status(200).send({message: "OK"});
        return;
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const deleteGame = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        const user = await users.getUserByAuthToken(authToken);

        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        const gameToDelete = await game.getGame(gameId);
        const gameReviews = await game.getReview(gameId);
        if (!gameToDelete[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        if (gameToDelete[0].creator_id !== user.id) {
            res.status(403).json({ error: "Forbidden. Only the creator of a game may delete it" });
            return;
        }
        if (!gameReviews) {
            res.status(403).json({ error: "Forbidden. Can not delete a game with one or more reviews" });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        await game.removeGame(gameId);
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const getGenres = async(req: Request, res: Response): Promise<void> => {
    try {
        const genres = await game.getGenres();
        res.status(200).json(genres);
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const getPlatforms = async(req: Request, res: Response): Promise<void> => {
    try {
        const platforms = await game.getPlatforms();
        res.status(200).json(platforms);
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {getAllGames, getGame, addGame, editGame, deleteGame, getGenres, getPlatforms};