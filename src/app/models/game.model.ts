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

const getGameForPlatform = async (platformId: number): Promise<any | null> => {
    const conn = await getPool().getConnection();
    const query = `
        SELECT * FROM game_platforms
        WHERE platform_id = ?`;
    const [rows] = await conn.query(query, [platformId]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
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

const newGame = async (userId: number, title: string, description: string, price: number, genreId: number): Promise<any> => {
    Logger.info(`Creating new game`);
    const conn = await getPool().getConnection();
    const query = `
INSERT INTO game (title, description, creation_date, creator_id, genre_id, price)
VALUES (?, ?, NOW(), ?, ?, ?)`;
    const [result] = await conn.query(query, [title, description, userId, genreId, price]);
    await conn.release();
    return result.insertId;
};

const newPlatformIds = async (gameId: number, platformIds: number[]): Promise<any> => {
    Logger.info(`Associating platforms with game ID ${gameId}`);
    const conn = await getPool().getConnection();
    if (platformIds.length > 0) {
        const values = platformIds.map(id => [gameId, id]);
        await conn.query(`INSERT INTO game_platforms (game_id, platform_id) VALUES ?`, [values]);
    }
    await conn.release();
};

const setPlatformIds = async (gameId: number, platformIds: number[]): Promise<any> => {
    Logger.info(`Updating platforms for game ID ${gameId}`);
    const conn = await getPool().getConnection();
    // Delete existing platform associations
    await conn.query(`DELETE FROM game_platforms WHERE game_id = ?`, [gameId]);
    // Insert new platform associations
    if (platformIds.length > 0) {
        const values = platformIds.map(id => [gameId, id]);
        await conn.query(`INSERT INTO game_platforms (game_id, platform_id) VALUES ?`, [values]);
    }
    await conn.release();
};

const getGameByTitle = async (title: string): Promise<Game | null> => {
    Logger.info(`Checking for game with title: ${title}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE title = ?';
    const [rows]: [Game[]] = await conn.query(query, [title]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
};

const getGameByGenre = async (genreId: number): Promise<Game | null> => {
    Logger.info(`Checking for game with genreId: ${genreId}`);
    const conn = await getPool().getConnection();
    const query = 'SELECT * FROM game WHERE genre_id = ?';
    const [rows]: [Game[]] = await conn.query(query, [genreId]);
    await conn.release();
    return rows.length > 0 ? rows[0] : null;
};

const getGameInfo = async (gameId: number): Promise<any | null> => {
    Logger.info(`Fetching game with ID ${gameId}`);
    const conn = await getPool().getConnection();

    const query = `
        SELECT
            g.id AS gameId,
            g.title,
            g.description,
            g.genre_id AS genreId,
            g.creation_date AS creationDate,
            g.creator_id AS creatorId,
            g.price,
            u.first_name AS creatorFirstName,
            u.last_name AS creatorLastName,
            (
                SELECT AVG(rating)
                FROM game_review
                WHERE game_id = g.id
            ) AS rating,
            (
                SELECT COUNT(*)
                FROM wishlist
                WHERE game_id = g.id
            ) AS numberOfWishlists,
            (
                SELECT COUNT(*)
                FROM owned
                WHERE game_id = g.id
            ) AS numberOfOwners
        FROM game g
                 JOIN user u ON g.creator_id = u.id
                 JOIN genre gen ON g.genre_id = gen.id
        WHERE g.id = ?`;

    const [gameData]: [any[]] = await conn.query(query, [gameId]);

    if (!gameData.length) {
        await conn.release();
        return null;
    }

    const platformQuery = `
        SELECT p.id AS platformId
        FROM game_platforms gp
                 JOIN platform p ON gp.platform_id = p.id
        WHERE gp.game_id = ?`;

    const [platformRows]: [{ platformId: number }[]] = await conn.query(platformQuery, [gameId]);
    await conn.release();

    return {
        gameId: gameData[0].gameId,
        title: gameData[0].title,
        description: gameData[0].description,
        genreId: gameData[0].genreId,
        creationDate: gameData[0].creationDate,
        creatorId: gameData[0].creatorId,
        price: gameData[0].price,
        creatorFirstName: gameData[0].creatorFirstName,
        creatorLastName: gameData[0].creatorLastName,
        rating: gameData[0].rating ? Number(gameData[0].rating) : 0,
        platformIds: platformRows.map((row: { platformId: number }) => row.platformId),
        numberOfWishlists: gameData[0].numberOfWishlists,
        numberOfOwners: gameData[0].numberOfOwners
    };
};

export { getGenres, getPlatforms, removeGame, getGame, getReview, setGame, getGameByTitle, setPlatformIds, getGameInfo, getGameByGenre, newGame, newPlatformIds, getGameForPlatform };