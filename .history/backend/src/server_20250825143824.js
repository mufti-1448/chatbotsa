require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const db = require("./db"); // ✅ sekarang dari src/db.js
const {
    getAnswer,
    chatbot
} = require("./bot"); // ✅ sekarang dari src/bot.js
const axios = require("axios");

const app = express();

// ✅ CORS hanya diaktifkan untuk development
app.use(cors({
    origin: process.env.NODE_ENV === "production" ? false : "http://localhost:3000",
    credentials: true
}));

app.use(express.json());

// ✅ Serve frontend build hasil React/Vue (apapun nanti) di production
const frontendPath = path.join(__dirname, "../../frontend/dist");
app.use(express.static(frontendPath));

// ====== Gemini API ======
async function askGemini(question, contextStr = "") {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) return "Konfigurasi server belum lengkap (GEMINI_API_KEY).";

    const body = {
        contents: [{
            role: "user",
            parts: [{
                text: `Anda adalah asisten AI untuk website SMK Syafi'i Akrom.
            
KONTEKS SEKOLAH:
${contextStr.slice(0, 4000)}

Pertanyaan: ${question}`
            }]
        }]
    };

    try {
        const response = await axios.post(
            `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
            body, {
                headers: {
                    "Content-Type": "application/json"
                }
            }
        );

        if (
            response.data ? .candidates ? . [0] ? .content ? .parts ? . [0] ? .text
        ) {
            return response.data.candidates[0].content.parts[0].text;
        }
        return response.data ? .error ? .message || "Gagal mendapatkan jawaban dari AI.";
    } catch (error) {
        console.error("Gemini API Error:", error.message);
        return "Maaf, sedang ada gangguan pada sistem AI. Silakan coba lagi nanti.";
    }
}

// ====== Context DB ======
async function buildContext() {
    try {
        const [statis, jur, eks, news] = await Promise.all([
            db.all(`SELECT key, value FROM statis`),
            db.all(`SELECT nama, deskripsi FROM jurusan`),
            db.all(`SELECT nama, pembina, deskripsi FROM ekskul`),
            db.all(`SELECT title, link, date FROM berita ORDER BY id DESC LIMIT 5`)
        ]);

        const map = Object.fromEntries(statis.map(s => [s.key, s.value]));
        const jurusanStr = jur.map(j => `• ${j.nama}: ${j.deskripsi || 'Tidak ada deskripsi'}`).join("\n") || "-";
        const ekskulStr = eks.map(e => `• ${e.nama}${e.pembina ? ` (Pembina: ${e.pembina})` : ''}`).join("\n") || "-";
        const newsStr = news.map(n => `• ${n.title} (${n.date || '-'}) -> ${n.link}`).join("\n") || "-";

        return `
SMK SYAFI'I AKROM PEKALONGAN

VISI: ${map.visi || "Belum tersedia"}
MISI: ${map.misi || "Belum tersedia"}
ALAMAT: ${map.alamat || "Belum tersedia"}
TELEPON: ${map.telp || "Belum tersedia"}
EMAIL: ${map.email || "Belum tersedia"}

JURUSAN:
${jurusanStr}

EKSTRAKURIKULER:
${ekskulStr}

BERITA TERBARU:
${newsStr}

Website: ${process.env.BASE_URL || "https://ponpes-smksa.sch.id/"}
`.trim();
    } catch (error) {
        console.error("Error building context:", error);
        return "Data sekolah belum tersedia.";
    }
}

// ====== API Routes ======
app.post("/ask", async (req, res) => {
    const q = (req.body ? .question || "").trim();
    if (!q) {
        return res.json({
            answer: "Masukkan pertanyaan yang ingin Anda tanyakan.",
            quickReplies: ["Info jurusan", "Info PPDB", "Ekstrakurikuler", "Kontak sekolah"]
        });
    }

    try {
        const botResponse = await getAnswer(q);

        if (botResponse.answer && botResponse.source !== "fallback") {
            return res.json(botResponse);
        }

        const ctx = await buildContext();
        const geminiAnswer = await askGemini(q, ctx);

        return res.json({
            answer: geminiAnswer,
            quickReplies: ["Info jurusan", "PPDB", "Kontak sekolah", "Ekstrakurikuler", "Berita terbaru", "Fasilitas sekolah"]
        });
    } catch (e) {
        console.error("Error in /ask:", e.message);
        return res.status(500).json({
            answer: "Maaf, terjadi kesalahan teknis."
        });
    }
});

app.get("/health", async (req, res) => {
    try {
        const health = await db.healthCheck();
        res.json({
            status: "ok",
            database: health,
            timestamp: new Date().toISOString()
        });
    } catch (e) {
        res.json({
            status: "error",
            error: e.message
        });
    }
});

// ====== Fallback: serve frontend (SPA support) ======
app.get("*", (req, res) => {
    res.sendFile(path.join(frontendPath, "index.html"));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
});
