const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./db');
const botHandler = require('./bot');
const questions = require('./questions');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend/public')));

// API Routes
app.post('/api/ask', async (req, res) => {
    try {
        const {
            question
        } = req.body;

        if (!question) {
            return res.status(400).json({
                error: 'Pertanyaan diperlukan'
            });
        }

        // 1. Cari di database terlebih dahulu
        const dbResponse = await questions.findAnswer(question);

        if (dbResponse) {
            return res.json({
                answer: dbResponse.answer,
                quickReplies: dbResponse.quick_replies || []
            });
        }

        // 2. Jika tidak ditemukan di database, gunakan Gemini AI
        const geminiAnswer = await botHandler.getGeminiResponse(question);

        // Berikan quick replies umum untuk jawaban dari Gemini
        const quickReplies = [
            "Informasi PPDB",
            "Informasi jurusan",
            "Informasi fasilitas",
            "Kontak sekolah"
        ];

        res.json({
            answer: geminiAnswer,
            quickReplies: quickReplies
        });

    } catch (error) {
        console.error('Error processing question:', error);
        res.status(500).json({
            answer: "Maaf, terjadi kesalahan pada sistem. Silakan coba lagi nanti."
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server chatbot berjalan dengan baik'
    });
});

// Serve frontend
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, '../../frontend/public/index.html'));
});

// Start server
app.listen(PORT, () => {
    console.log(`Server berjalan di port ${PORT}`);
});