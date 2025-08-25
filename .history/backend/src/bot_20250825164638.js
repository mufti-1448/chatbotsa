const db = require('./db');

// Fungsi utama untuk mendapatkan jawaban
const getAnswer = async (question) => {
    try {
        // 1. Cari di database terlebih dahulu
        const dbResponse = await searchInDatabase(question);

        if (dbResponse) {
            return {
                answer: dbResponse.answer,
                quickReplies: dbResponse.quick_replies || [],
                source: 'database'
            };
        }

        // 2. Jika tidak ditemukan di database, gunakan Gemini AI
        const geminiAnswer = await getGeminiResponse(question);

        return {
            answer: geminiAnswer,
            quickReplies: [
                "Informasi PPDB",
                "Informasi jurusan", 
                "Informasi fasilitas",
                "Kontak sekolah"
            ],
            source: 'gemini_ai'
        };

    } catch (error) {
        console.error('Error in getAnswer:', error);
        throw error;
    }
};

// Fungsi untuk mencari di database
const searchInDatabase = async (question) => {
    try {
        const result = await db.query(
            `SELECT answer, quick_replies 
             FROM chatbot_responses 
             WHERE question ILIKE $1 
             OR $1 ILIKE '%' || question || '%'
             OR EXISTS (
                 SELECT 1 
                 FROM jsonb_array_elements_text(quick_replies) AS reply 
                 WHERE reply ILIKE $1
             )`,
            [`%${question}%`]
        );
        
        return result.rows[0] || null;
    } catch (error) {
        console.error('Database query error:', error);
        throw error;
    }
};

// Fungsi untuk mendapatkan response dari Gemini AI
const getGeminiResponse = async (question) => {
    try {
        // Implementasi koneksi ke Gemini AI
        // Ganti dengan API call sebenarnya ke Gemini AI
        
        // Simulasi response AI
        const aiResponses = [
            `Berdasarkan pertanyaan "${question}", saya sarankan untuk menghubungi bagian administrasi sekolah untuk informasi lebih detail.`,
            `Untuk informasi mengenai "${question}", silakan kunjungi website resmi sekolah atau datang langsung ke kampus.`,
            `Pertanyaan yang bagus! "${question}" adalah topik yang sering ditanyakan. Mohon hubungi customer service kami untuk jawaban yang lebih spesifik.`
        ];
        
        // Return random response untuk simulasi
        return aiResponses[Math.floor(Math.random() * aiResponses.length)];
        
    } catch (error) {
        console.error('Gemini AI error:', error);
        return "Maaf, saya sedang tidak bisa menjawab pertanyaan tersebut saat ini. Silakan coba lagi nanti atau hubungi admin sekolah.";
    }
};

module.exports = { getAnswer, getGeminiResponse, searchInDatabase };