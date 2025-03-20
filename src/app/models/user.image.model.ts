import { getPool } from '../../config/db';
import Logger from '../../config/logger';

const getImageByUserId = async (userId: number) => {
    Logger.info(`Fetching image for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT image_filename FROM user WHERE id = ?';
    const [rows] = await conn.query(query, [userId]);
    await conn.release();
    if (!rows[0] || rows[0].image_filename === null) {
        return null;
    }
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

const setImage = async (userId: number, imageFilename: string): Promise<any> => {
    Logger.info(`Setting image for user ID ${userId} with image ${imageFilename}`);
    const conn = await getPool().getConnection();
    const query = 'UPDATE user SET image_filename = ? WHERE id = ?';
    const [result] = await conn.query(query, [imageFilename, userId]);
    await conn.release();
    return result;
};

export { getImageByUserId, removeImageByUserId, setImage };