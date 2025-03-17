type User = {
    /**
     * User id as defined by the database
     */
    id: number;
    /**
     * User's email as entered when created
     */
    email: string;
    /**
     * User's first name as entered when created
     */
    firstName: string;
    /**
     * User's last name as entered when created
     */
    lastName: string;
    /**
     * User's image filename as entered when created - default to NULL
     */
    imageFilename: string;
    /**
     * User's hashed password as entered when created
     */
    password: string;
    /**
     * User's authenticating token as entered when created - default to NULL
     */
    authToken: string;
};