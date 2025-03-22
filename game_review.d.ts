type Game_review = {
    /**
     *  id as defined by the database
     */
    id: number;
    /**
     * Game id as defined by the database
     */
    game_id: number;
    /**
     * User's id as defined by the database
     */
    user_id: number;
    /**
     * Rating as entered when created
     */
    rating: number;
    /**
     * Review as entered when created
     */
    review: string;
    /**
     * Timestamp as entered when created
     */
    timestamp: number;
};