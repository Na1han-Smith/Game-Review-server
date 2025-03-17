import bcrypt from 'bcrypt';

const hash = async (password: string): Promise<string> => {
    const saltRounds = 10;
    return bcrypt.hash(password, saltRounds);
}

const compare = async (password: string, comp: string): Promise<boolean> => {
    return bcrypt.compare(password, comp);
}

export {hash, compare}