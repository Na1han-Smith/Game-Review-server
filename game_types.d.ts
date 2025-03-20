type Game = {
    /**
     * Game id as defined by the database
     */
    id: number;
    /**
     * Game's title as entered when created
     */
    title: string;
    /**
     * Game's description as entered when created
     */
    description: string;
    /**
     * Game's creation date as entered when created
     */
    creation_date: string;
    /**
     * Game's image filename as entered when created - default to NULL
     */
    image_filename: string;
    /**
     * User's id who created game, to link tables
     */
    creator_id: number;
    /**
     * Genre id to link tables
     */
    genre_id: number;
    /**
     * Game's price
     */
    price: number;
};