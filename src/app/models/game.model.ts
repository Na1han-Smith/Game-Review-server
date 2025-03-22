import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';

const getGenres = async (): Promise<Genre[] | null> => {
    Logger.info(`Fetching all genres`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM genre';
    const [rows]: [Genre[]] = await conn.query(query);
    await conn.release();
    return rows;
};

const getPlatforms = async (): Promise<Platform[] | null> => {
    Logger.info(`Fetching all genres`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM platform';
    const [rows]: [Platform[]] = await conn.query(query);
    await conn.release();
    return rows;
};

const removeGame = async (gameId: number): Promise<void> => {
    const conn = await getPool().getConnection();
    const query = 'DELETE FROM game WHERE game_id = ?';
    await conn.query(query, [gameId]);
    await conn.release();
};

const getGame = async (gameId: number): Promise<Game[] | null> => {
    Logger.info(`Fetching game with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE id = ?';
    const [rows]: [Game[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const getReview = async (gameId: number): Promise<Game_review[] | null> => {
    Logger.info(`Fetching game review with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game_review WHERE game_id = ?';
    const [rows]: [Game_review[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const setGame = async (gameId: number, title: string, description: string, price: number, genreId: number): Promise<any> => {
    Logger.info(`Updating game ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = `
UPDATE game
SET title = ?, description = ?, price = ?, genre_id = ?
WHERE id = ?`;
    const [result] = await conn.query(query, [title, description, price, genreId, gameId]);
    await conn.release();
    return result;
};

const getGameByTitle = async (title: string): Promise<Game | null> => {
    Logger.info(`Checking for game with title: ${title}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE title = ?';
    const [rows]: [Game[]] = await conn.query(query, [title]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
};

export { getGenres, getPlatforms, removeGame, getGame, getReview, setGame, getGameByTitle };