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
    first_name: string;
    /**
     * User's last name as entered when created
     */
    last_name: string;
    /**
     * User's image filename as entered when created - default to NULL
     */
    image_filename: string;
    /**
     * User's hashed password as entered when created
     */
    password: string;
    /**
     * User's authenticating token as entered when created - default to NULL
     */
    auth_token: string;
};