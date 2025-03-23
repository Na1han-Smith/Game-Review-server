import {Request, Response} from "express";
import Logger from "../../config/logger";
import * as gameReview from '../models/game.review.model';
import * as users from '../models/user.model';
import {validate} from "../services/validator";
import * as schemas from "../resources/schemas.json";


const getGameReviews = async (req: Request, res: Response): Promise<void> => {
    try {
        const gameId = parseInt(req.params.id, 10);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        const game = await gameReview.getOne(gameId);
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        if (!game[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        const gameReviews = await gameReview.getGameReviews(gameId);

        res.status(200).json(gameReviews);
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
};

const addGameReview = async(req: Request, res: Response): Promise<void> => {
    try {
        const authToken = req.header("X-Authorization");
        const gameId = parseInt(req.params.id, 10);
        const rating = req.body.rating;
        const review = req.body.review;
        const validation = await validate(schemas.game_review_post, req.body);
        if (validation !== true) {
            res.status(400).json({ error: "Bad Request." });
            return;
        }
        if (isNaN(gameId)) {
            res.status(400).json({ error: "Bad request." });
            return;
        }
        const gameR = await gameReview.getOne(gameId);
        const game = await gameReview.getOneGame(gameId);
        if (!gameR[0]) {
            res.status(404).json({ error: "Not Found. No game found with id" });
            return;
        }
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized" });
            return;
        }
        const user = await users.getUserByAuthToken(authToken);
        if (game[0].creator_id === user.id) {
            res.status(403).json({ error: "Forbidden. Cannot review your own game." });
            return;
        }
        const allGameReviews = await gameReview.getGameReviews(gameId);
        const hasReviewed = allGameReviews.some(reviews => reviews.reviewerId === user.id);
        if (hasReviewed) {
            res.status(403).json({ error: "Forbidden. Can only review a game once." });
            return;
        }
        await gameReview.insert(gameId, user.id, rating, review);
        res.status(201).send({message: "Created"});
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {getGameReviews, addGameReview};