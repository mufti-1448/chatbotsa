const db = require('./db');

const findAnswer = async (question) => {
    try {
        const result = await db.query(
            `SELECT answer, quick_replies 
             FROM chatbot_responses 
             WHERE question ILIKE $1 
             OR $1 ILIKE ANY(
                 SELECT jsonb_array_elements_text(quick_replies) 
                 FROM chatbot_responses
             )`,
            [`%${question}%`]
        );

        return result.rows[0] || null;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};

module.exports = {
    findAnswer
};