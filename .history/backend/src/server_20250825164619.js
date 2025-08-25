const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const db = require('./db');
const {
    getAnswer
} = require('./bot'); // Import fungsi getAnswer
const questions = require('./questions');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../../frontend/public')));

// API Routes - Versi yang disederhanakan dengan getAnswer
app.post('/api/ask', async (req, res) => {
    try {
        const {
            question
        } = req.body;

        if (!question || question.trim() === '') {
            return res.status(400).json({
                error: 'Pertanyaan diperlukan',
                quickReplies: ["Coba tanya sesuatu", "Informasi jurusan", "PPDB"]
            });
        }

        // Gunakan fungsi getAnswer yang terintegrasi
        const response = await getAnswer(question);

        res.json(response);

    } catch (error) {
        console.error('Error processing question:', error);
        res.status(500).json({
            answer: "Maaf, terjadi kesalahan pada sistem. Silakan coba lagi nanti.",
            quickReplies: ["Coba lagi", "Hubungi admin", "FAQ"]
        });
    }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
    res.json({
        status: 'OK',
        message: 'Server chatbot berjalan dengan baik',
        timestamp: new Date().toISOString()
    });
});

// Error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        error: 'Terjadi kesalahan internal server',
        quickReplies: []
    });
});

// 404 handler untuk API routes
app.use('/api/*', (req, res) => {
    res.status(404).json({
        error: 'Endpoint API tidak ditemukan',
        quickReplies: []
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

module.exports = app;