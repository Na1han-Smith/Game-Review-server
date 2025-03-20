import { getPool } from '../../config/db';
import Logger from '../../config/logger';

const getImageByGameId = async (gameId: number) => {
    Logger.info(`Fetching image for game ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT image_filename FROM game WHERE id = ?';
    const [rows] = await conn.query(query, [gameId]);
    await conn.release();
    if (!rows[0] || rows[0].image_filename === null) {
        return null;
    }
    return rows[0];
};

const setImage = async (gameId: number, imageFilename: string): Promise<any> => {
    Logger.info(`Setting image for game ID ${gameId} with image ${imageFilename}`);
    const conn = await getPool().getConnection();
    const query = 'UPDATE game SET image_filename = ? WHERE id = ?';
    const [result] = await conn.query(query, [imageFilename, gameId]);
    await conn.release();
    return result;
};

const getGameCreatorId = async (gameId: number) => {
    Logger.info(`Fetching creator ID for game ID ${gameId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT creator_id FROM game WHERE id = ?';
    const [rows] = await conn.query(query, [gameId]);
    await conn.release();
    return rows[0];
};

export { getImageByGameId, setImage, getGameCreatorId };