import { getPool } from '../../config/db';
import Logger from '../../config/logger';
import { ResultSetHeader } from 'mysql2';


const getOne = async (id: number): Promise<User[] | null> => {
    Logger.info(`Fetching user with ID ${id}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM user WHERE id = ?';
    const [rows]: [User[]] = await conn.query(query, [id]);
    await conn.release();
    return rows;
};

const findByEmail = async (email: string): Promise<User | null> => {
    Logger.info(`Fetching user with email ${email}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM user WHERE email = ?';
    const [rows]: [User[]] = await conn.query(query, [email]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
};

const insert = async (email: string, firstName: string, lastName: string, password: string, imageFilename: string | null = null): Promise<ResultSetHeader> => {
    Logger.info(`Adding new user: ${email}`);
    const conn = await getPool().getConnection();
    const query = 'INSERT INTO user (email, first_name, last_name, password, image_filename) VALUES (?, ?, ?, ?, ?)';
    const [result] = await conn.query(query, [email, firstName, lastName, password, imageFilename]);
    await conn.release();
    return result;
};

const storeAuthToken = async (userId: number, token: string): Promise<void> => {
    Logger.info(`Storing auth token for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'UPDATE user SET auth_token = ? WHERE id = ?';
    await conn.query(query, [token, userId]);
    await conn.release();
};

const findByAuthToken = async (authToken: string): Promise<User | null> => {
    Logger.info(`Fetching user by auth token`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM user WHERE auth_token = ?';
    const [rows]: [User[]] = await conn.query(query, [authToken]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
};

const alter = async (): Promise<any> => {
    return null;
};

const remove = async (id: number): Promise<ResultSetHeader> => {
    Logger.info(`Deleting user with ID ${id}`);
    const conn = await getPool().getConnection();
    const query = 'DELETE FROM user WHERE id = ?';
    const [result] = await conn.query(query, [id]);
    await conn.release();
    return result;
};

export { getOne, insert, alter, remove, findByEmail, storeAuthToken, findByAuthToken };