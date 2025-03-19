import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';

const getImageByUserId = async (userId: number) => {
    Logger.info(`Fetching image for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT image_filename FROM user WHERE id = ?';
    const [rows] = await conn.query(query, [userId]);
    await conn.release();
    return rows[0];
};

const removeImageByUserId = async (userId: number) => {
    Logger.info(`Delete image for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'UPDATE user SET image_filename = NULL WHERE id = ?';
    const [rows] = await conn.query(query, [userId]);
    await conn.release();
    return rows[0];
};

const updateImageByUserId = async (userId: number, newImageFilename: string): Promise<ResultSetHeader> => {
    Logger.info(`Update image for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'UPDATE user SET image_filename = ? WHERE user_id = ?';
    const [result] = await conn.query(query, [newImageFilename, userId]);
    await conn.release();
    return result;
};

export { getImageByUserId, removeImageByUserId, updateImageByUserId };