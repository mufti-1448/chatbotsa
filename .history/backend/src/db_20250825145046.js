const {
    Pool
} = require("pg");

class Database {
    constructor() {
        this.pool = new Pool({
            connectionString: process.env.DATABASE_URL,
            ssl: {
                rejectUnauthorized: false
            }, // penting untuk Railway
        });
    }

    // Jalankan query (bisa SELECT, INSERT, UPDATE, dll.)
    async query(sql, params = []) {
        try {
            const result = await this.pool.query(sql, params);
            return result;
        } catch (err) {
            console.error("❌ Database query error:", err);
            throw err;
        }
    }

    // Inisialisasi tabel
    async init() {
        try {
            await this.query(`
        CREATE TABLE IF NOT EXISTS statis (
          key TEXT PRIMARY KEY,
          value TEXT,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS jurusan (
          id SERIAL PRIMARY KEY,
          nama TEXT UNIQUE NOT NULL,
          deskripsi TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS ekskul (
          id SERIAL PRIMARY KEY,
          nama TEXT UNIQUE NOT NULL,
          pembina TEXT,
          deskripsi TEXT,
          jadwal TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS berita (
          id SERIAL PRIMARY KEY,
          title TEXT NOT NULL,
          link TEXT UNIQUE NOT NULL,
          date TEXT,
          excerpt TEXT,
          image_url TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS fasilitas (
          id SERIAL PRIMARY KEY,
          nama TEXT UNIQUE NOT NULL,
          deskripsi TEXT,
          lokasi TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            await this.query(`
        CREATE TABLE IF NOT EXISTS ppdb_info (
          id SERIAL PRIMARY KEY,
          tahun_ajaran TEXT NOT NULL,
          informasi TEXT,
          persyaratan TEXT,
          jadwal TEXT,
          biaya TEXT,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        );
      `);

            console.log("✅ PostgreSQL tables initialized");

            await this.insertDefaultData();
        } catch (err) {
            console.error("❌ Error initializing database:", err);
        }
    }

    // Masukkan data default (visi, misi, dll.)
    async insertDefaultData() {
        try {
            const statisCount = await this.query(`SELECT COUNT(*) FROM statis`);
            if (parseInt(statisCount.rows[0].count) === 0) {
                console.log("📝 Inserting default static data...");
                const defaultData = [
                    ["visi", "Tersedianya generasi muda yang profesional, mandiri ..."],
                    ["misi", "1. Menyiapkan peserta didik agar menjadi manusia produktif ..."],
                    ["alamat", "Jl. Pelita 1 No. 322 (Perum Buaran Indah) Kota Pekalongan Jawa Tengah"],
                    ["telp", "(0285) 410447"],
                    ["email", "smk_sa@ymail.com"],
                    ["website", "https://ponpes-smksa.sch.id/"],
                ];

                for (const [key, value] of defaultData) {
                    await this.query(
                        `INSERT INTO statis (key, value) VALUES ($1, $2)
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = CURRENT_TIMESTAMP`,
                        [key, value]
                    );
                }
            }

            const jurusanCount = await this.query(`SELECT COUNT(*) FROM jurusan`);
            if (parseInt(jurusanCount.rows[0].count) === 0) {
                console.log("📝 Inserting default jurusan data...");
                const defaultJurusan = [
                    ["Teknik Komputer dan Jaringan", "Mempelajari perakitan, instalasi, perbaikan, dan perawatan komputer serta jaringan"],
                    ["Rekayasa Perangkat Lunak", "Fokus pada pemrograman, pengembangan software, dan aplikasi mobile"],
                    ["Multimedia", "Mempelajari desain grafis, animasi, video editing, dan produksi konten digital"],
                ];
                for (const [nama, deskripsi] of defaultJurusan) {
                    await this.query(
                        `INSERT INTO jurusan (nama, deskripsi)
             VALUES ($1, $2)
             ON CONFLICT (nama) DO NOTHING`,
                        [nama, deskripsi]
                    );
                }
            }

            const ekskulCount = await this.query(`SELECT COUNT(*) FROM ekskul`);
            if (parseInt(ekskulCount.rows[0].count) === 0) {
                console.log("📝 Inserting default ekskul data...");
                const defaultEkskul = [
                    ["Pramuka", "Pak Ahmad", "Kegiatan kepanduan untuk melatih leadership"],
                    ["Robotik", "Bu Siti", "Klub robotika dan programming"],
                    ["Seni Islami", "Bu Fatima", "Pengembangan baca seni islami"],
                ];
                for (const [nama, pembina, deskripsi] of defaultEkskul) {
                    await this.query(
                        `INSERT INTO ekskul (nama, pembina, deskripsi)
             VALUES ($1, $2, $3)
             ON CONFLICT (nama) DO NOTHING`,
                        [nama, pembina, deskripsi]
                    );
                }
            }
        } catch (err) {
            console.error("❌ Error inserting default data:", err);
        }
    }

    // Health check
    async healthCheck() {
        try {
            await this.query("SELECT 1");
            return {
                status: "healthy",
                timestamp: new Date().toISOString()
            };
        } catch (err) {
            return {
                status: "unhealthy",
                error: err.message,
                timestamp: new Date().toISOString()
            };
        }
    }
}

const database = new Database();
database.init();

module.exports = database;
