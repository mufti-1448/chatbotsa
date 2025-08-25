const db = require('./db');

// Fungsi untuk mencari jawaban di database
function findAnswer(question) {
    return new Promise((resolve, reject) => {
        // Cari pertanyaan yang mirip menggunakan LIKE
        const query = `
      SELECT answer, quick_replies 
      FROM chatbot_responses 
      WHERE question LIKE ? 
      OR question LIKE ?
      OR question LIKE ?
      LIMIT 1
    `;

        const searchTerms = [
            `%${question}%`,
            `%${question.split(' ')[0]}%`,
            `%${question.split(' ').slice(-1)[0]}%`
        ];

        db.get(query, searchTerms, (err, row) => {
            if (err) {
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
}

// Fungsi untuk menyimpan interaksi
function saveInteraction(question, answer, source) {
    return new Promise((resolve, reject) => {
        const query = `
      INSERT INTO chat_logs (question, answer, response_source)
      VALUES (?, ?, ?)
    `;

        db.run(query, [question, answer, source], function (err) {
            if (err) {
                reject(err);
            } else {
                resolve(this.lastID);
            }
        });
    });
}

// Fungsi untuk menambah pertanyaan baru ke database
function addQuestion(question, answer, quickReplies = null) {
    return new Promise((resolve, reject) => {
        const query = `
      INSERT INTO chatbot_responses (question, answer, quick_replies)
      VALUES (?, ?, ?)
    `;

        const quickRepliesStr = quickReplies ? JSON.stringify(quickReplies) : null;

        db.run(query, [question, answer, quickRepliesStr], function (err) {
            if (err) {
                reject(err);
            } else {
                resolve(this.lastID);
            }
        });
    });
}

module.exports = {
    findAnswer,
    saveInteraction,
    addQuestion
};