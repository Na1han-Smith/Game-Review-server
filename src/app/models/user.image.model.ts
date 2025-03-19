import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';

const getImageByUserId = async (userId: number) => {
    const conn = await getPool().getConnection();
    const query = 'SELECT image_filename FROM user WHERE id = ?';
    const [rows] = await conn.query(query, [userId]);
    await conn.release();
    return rows[0];
};

export { getImageByUserId };