import {Request, Response} from "express";
import Logger from '../../config/logger';
import * as users from '../models/user.model';
import * as schemas from '../resources/schemas.json';
import { validate } from "../services/validator";
import { hash } from '../services/passwords';
import { compare } from '../services/passwords';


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
        // Insert data
        const { email, firstName, lastName, password, imageFilename } = req.body;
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
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const logout = async (req: Request, res: Response): Promise<void> => {
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

const view = async (req: Request, res: Response): Promise<void> => {
    Logger.http(`GET single user id: ${req.params.id}`);
    const id = req.params.id;
    try {
        const result = await users.getOne(parseInt(id, 10));
        if (result.length === 0) {
            res.status(404).send('User not found');
        } else {
            const user = result[0];
            // res.status(200).send(user);

            // res.status(200).send({
            //     "firstName": user.firstName,
            //     "lastName": user.lastName,
            //     "email": user.email
            // });
            res.status(200).send({
                "firstName": user.firstName,
                "lastName": user.lastName,
                "email": user.email
            });
        }
    } catch (err) {
        Logger.error(err);
        res.status(500).send(`ERROR reading user ${id}: ${err}`);
    }
}

const update = async (req: Request, res: Response): Promise<void> => {
    try {
        res.statusMessage = "Not Implemented";
        res.status(501).send();
    } catch (err) {
        Logger.error(err);
        res.statusMessage = "Internal Server Error";
        res.status(500).send();
    }
}

export {register, login, logout, view, update}