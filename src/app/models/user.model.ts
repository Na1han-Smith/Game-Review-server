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

const getAuthToken = async (userId: number): Promise<string | null> => {
    Logger.info(`Retrieving auth token for user ID ${userId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT auth_token FROM user WHERE id = ?';
    const [rows] = await conn.query(query, [userId]);
    await conn.release();
    return rows[0].auth_token;
};

const getUserByAuthToken = async (token: string): Promise<any | null> => {
    Logger.info(`Retrieving user for auth token`);
    const conn = await getPool().getConnection();
    const query = 'SELECT id, first_name, last_name, email FROM user WHERE auth_token = ?';
    const [rows] = await conn.query(query, [token]);
    await conn.release();
    return rows[0];
};

const alter = async (id: number, email: string, firstName: string, lastName: string, password: string): Promise<ResultSetHeader> => {
    Logger.info(`Updating user ${id}`);
    const conn = await getPool().getConnection();
    let query;
    let values;
    if (password) {
        query = 'UPDATE user SET first_name = ?, last_name = ?, email = ?, password = ? WHERE id = ?';
        values = [firstName, lastName, email, password, id];
    } else {
        query = 'UPDATE user SET first_name = ?, last_name = ?, email = ? WHERE id = ?';
        values = [firstName, lastName, email, id];
    }
    const [result] = await conn.query(query, values);
    await conn.release();
    return result;
};

const remove = async (id: number): Promise<ResultSetHeader> => {
    Logger.info(`Deleting user with ID ${id}`);
    const conn = await getPool().getConnection();
    const query = 'DELETE FROM user WHERE id = ?';
    const [result] = await conn.query(query, [id]);
    await conn.release();
    return result;
};

export { getOne, insert, alter, remove, findByEmail, storeAuthToken, getAuthToken, getUserByAuthToken };