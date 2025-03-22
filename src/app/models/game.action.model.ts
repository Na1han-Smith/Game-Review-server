import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';


const getOneGame = async (gameId: number): Promise<Game[] | null> => {
    Logger.info(`Fetching game with ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE id = ?';
    const [rows]: [Game[]] = await conn.query(query, [gameId]);
    await conn.release();
    return rows;
};

const addWishlist = async (gameId: number, userId: number): Promise<ResultSetHeader> => {
    Logger.info(`Adding game: ${gameId} to wishlist`);
    const conn = await getPool().getConnection();
    const query = 'INSERT INTO wishlist (game_id, user_id) VALUES (?, ?)';
    const [result] = await conn.query(query, [gameId, userId]);
    await conn.release();
    return result;
};

const getOwned = async (gameId: number, userId: number): Promise<Owned[] | null> => {
    Logger.info(`Checking if user ${userId} owns game ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM owned WHERE game_id = ? AND user_id = ?';
    const [rows]: [Owned[]] = await conn.query(query, [gameId, userId]);
    await conn.release();
    return rows.length > 0 ? rows : null;
};

const addOwned = async (gameId: number, userId: number): Promise<ResultSetHeader> => {
    Logger.info(`Adding game: ${gameId} to owned`);
    const conn = await getPool().getConnection();
    const query = 'INSERT INTO owned (game_id, user_id) VALUES (?, ?)';
    const [result] = await conn.query(query, [gameId, userId]);
    await conn.release();
    return result;
};

const getWishlist = async (gameId: number, userId: number): Promise<Wishlist[] | null> => {
    Logger.info(`Checking if user ${userId} has wish-listed game ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM wishlist WHERE game_id = ? AND user_id = ?';
    const [rows]: [Wishlist[]] = await conn.query(query, [gameId, userId]);
    await conn.release();
    return rows.length > 0 ? rows : null;
};

const removeWishlist = async (gameId: number, userId: number): Promise<void> => {
    const conn = await getPool().getConnection();
    const query = 'DELETE FROM wishlist WHERE game_id = ? AND user_id = ?';
    await conn.query(query, [gameId, userId]);
    await conn.release();
};

const removeOwned = async (gameId: number, userId: number): Promise<void> => {
    const conn = await getPool().getConnection();
    const query = 'DELETE FROM owned WHERE game_id = ? AND user_id = ?';
    await conn.query(query, [gameId, userId]);
    await conn.release();
};

export { getOneGame, addWishlist, getOwned, addOwned, getWishlist, removeWishlist, removeOwned };