// src/db.js
const {
    Pool
} = require("pg");

const isProduction = process.env.NODE_ENV === "production";

const pool = new Pool({
    connectionString: process.env.DATABASE_URL || "postgresql://postgres:password@localhost:5432/chatbotdb",
    ssl: isProduction ? {
        rejectUnauthorized: false
    } : false, // ✅ hanya pakai SSL di production
});

class Database {
    static async query(text, params) {
        try {
            const res = await pool.query(text, params);
            return res;
        } catch (err) {
            console.error("❌ Database query error:", err);
            throw err;
        }
    }

    static async init() {
        try {
            await this.query(`
        CREATE TABLE IF NOT EXISTS chats (
          id SERIAL PRIMARY KEY,
          question TEXT NOT NULL,
          answer TEXT NOT NULL,
          created_at TIMESTAMP DEFAULT NOW()
        )
      `);
            console.log("✅ Database initialized successfully");
        } catch (err) {
            console.error("❌ Error initializing database:", err);
        }
    }
}

module.exports = Database;
