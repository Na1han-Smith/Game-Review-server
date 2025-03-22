import {Request, Response} from "express";
import Logger from '../../config/logger';
import * as users from '../models/user.model';
import * as schemas from '../resources/schemas.json';
import { validate } from "../services/validator";
import { hash } from '../services/passwords';
import { compare } from '../services/passwords';
import crypto from "crypto";


const register = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`POST create a user with: ${JSON.stringify({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: req.body.password
    })}`);
    try {
        // Validate request body
        const validation = await validate(schemas.user_register, req.body);
        if (validation !== true) {
            res.statusMessage = `Bad Request: ${validation.toString()}`;
            res.status(400).json({ error: validation });
            return;
        }
        const { email, firstName, lastName, password, imageFilename } = req.body;
        // Check email already in use
        const existingUser = await users.findByEmail(email);
        if (existingUser) {
            res.status(403).json({ error: 'Email must not be returned' });
            return;
        }
        // Insert data
        const hashedPassword = await hash(password);
        const result = await users.insert(email, firstName, lastName, hashedPassword, imageFilename || null);
        res.status(201).send({
            message: 'User registered successfully',
            userId: result.insertId,
            firstName,
            lastName
        });
    } catch (err) {
        Logger.error(err);
        res.status(500).send(`ERROR creating user ${users}: ${err}`);
    }
};

const login = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`POST login attempt for: ${req.body.email}`);
    try {
        const { email, password } = req.body;
        // Validate request body
            const validation = await validate(schemas.user_login, req.body);
            if (validation !== true) {
                res.status(400).json({ error: "Bad Request. Invalid information" });
                return;
            }
        // Check if user exists
        const user = await users.findByEmail(email);
        if (!user) {
            res.status(401).json({ error: "Unauthorized. Incorrect email/password" });
            return;
        }
        // Compare passwords
        const passwordMatch = await compare(password, user.password);
        if (!passwordMatch) {
            res.status(401).json({ error: "Unauthorized. Incorrect email/password" });
            return;
        }
        // Create authentication token
        const authToken = crypto.randomBytes(32).toString("hex");
        await users.storeAuthToken(user.id, authToken);
        // Return both token and userId in the response
        res.status(200).json({
            message: "OK",
            token: authToken,
            userId: user.id
        });
    } catch (err) {
        Logger.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
};

const logout = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`POST log out attempt`);
    try {
        // Only authorized users can log out
        const authToken = req.header("X-Authorization");
        if (!authToken) {
            res.status(401).json({ error: "Unauthorized. Cannot log out if you are not authenticated" });
            return;
        }
        // Find user by authToken
        const user = await users.getUserByAuthToken(authToken);
        if (!user) {
            res.status(401).json({ error: "Unauthorized. Invalid auth token" });
            return;
        }
        await users.storeAuthToken(user.id, null);
        res.status(200).json({ message: "OK" });
    } catch (err) {
        Logger.error(err);
        res.status(500).json({ error: "Internal Server Error" });
    }
}

const view = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`GET single user id: ${req.params.id}`);
    const id = req.params.id;
    try {
        // // Validation
        const validation = await validate(schemas.user_edit, req.body);
        if (validation !== true) {
            res.status(400).json({ error: "Bad Request" });
            return;
        }
        // Get result user
        const result = await users.getOne(parseInt(id, 10));
        if (result.length === 0) {
            res.status(404).send("Not Found. No user with specified ID");
            return;
        }
        const user = result[0];
        const authToken = req.header("X-Authorization");
        const userToken = await users.getAuthToken(user.id);
        if (userToken === authToken) {
            res.status(200).send({
                firstName: user.first_name,
                lastName: user.last_name,
                email: user.email
            });
        } else {
            res.status(200).send({
                firstName: user.first_name,
                lastName: user.last_name,
            });
        }
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
}

const update = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`PATCH update user details: ${JSON.stringify({
        email: req.body.email,
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        password: req.body.password,
        currentPassword: req.body.currentPassword
    })}`);
    try {
        // Validate request body
        const validation = await validate(schemas.user_edit, req.body);
        if (validation !== true) {
            res.statusMessage = `Bad Request: ${validation.toString()}`;
            res.status(400).json({error: "Bad request."});
            return;
        }
        const {email, firstName, lastName, password, currentPassword} = req.body;
        const id = Number(req.params.id);
        if (!id || isNaN(Number(id))) {
            res.status(400).json({error: "Bad request."});
            return;
        }
        // Ensure `currentPassword` and password are provided if changing password
        if ((!currentPassword && password) || (currentPassword && !password)) {
            res.status(400).json({error: "Bad request."});
            return;
        }
        const authToken = req.header("X-Authorization");
        if (!authToken) {
            res.status(401).json({error: "Unauthorized or Invalid currentPassword"});
            return;
        }
        // Can not edit another user's information
        const user = await users.getUserByAuthToken(authToken);
        if (!user || user.id !== id) {
            res.status(403).json({ error: "Can not edit another user's information" });
            return;
        }
        // Email is already in use
        const existingUser = await users.findByEmail(email);
        if (existingUser) {
            res.status(403).json({error: 'Email is already in use'});
            return;
        }
        // Identical current and new passwords
        if (password !== undefined && currentPassword !== undefined && password === currentPassword) {
            if (password === currentPassword) {
                res.status(403).json({error: 'Identical current and new passwords'});
                return;
            }
        }
        const result = await users.alter(user.id, email, firstName, lastName, password);
        if (result.affectedRows === 0) {
            res.status(404).send({error: 'Not Found'});
        } else {
            res.status(200).json({ message: "OK" });
        }
    } catch (err) {
        Logger.error(err);
        res.status(500).send("Internal Server Error");
    }
}

export {register, login, logout, view, update}