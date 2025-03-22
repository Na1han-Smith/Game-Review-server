import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';


const getGameReviews = async (gameId: number): Promise<{
    reviewerId: number;
    reviewerFirstName: string;
    reviewerLastName: string;
    rating: number;
    review: string;
    timestamp: string
}[]> => {
    Logger.info(`Fetching reviews for game with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = `
        SELECT
            gr.user_id AS reviewerId,
            u.first_name AS reviewerFirstName,
            u.last_name AS reviewerLastName,
            gr.rating,
            gr.review,
            gr.timestamp
        FROM game_review gr
                 JOIN user u ON gr.user_id = u.id
        WHERE gr.game_id = ?
        ORDER BY gr.timestamp DESC`;
    const [rows]: [{ reviewerId: number; reviewerFirstName: string; reviewerLastName: string; rating: number; review: string;  timestamp: string; }[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const getOne = async (gameId: number): Promise<Game_review[] | null> => {
    Logger.info(`Fetching game review with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game_review WHERE game_id = ?';
    const [rows]: [Game_review[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const getOneGame = async (gameId: number): Promise<Game[] | null> => {
    Logger.info(`Fetching game with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE id = ?';
    const [rows]: [Game[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const insert = async (gameId: number, userId: number, rating: number, review: string | null): Promise<ResultSetHeader> => {
    Logger.info(`Adding new game review for: ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'INSERT INTO game_review (game_id, user_id, rating, review) VALUES (?, ?, ?, ?)';
    const [result] = await conn.query(query, [gameId, userId, rating, review]);
    await conn.release();
    return result;
};

export { getGameReviews, getOne, getOneGame, insert };