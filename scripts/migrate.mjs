// Jadvallarni yaratadi (bir martalik; qayta ishga tushirish xavfsiz — IF NOT EXISTS).
// Yangi Neon bazasi ulanganda bir marta ishga tushiring:
//   DATABASE_URL='postgresql://...' node scripts/migrate.mjs
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
if (!url?.startsWith("postgres")) {
  console.error("DATABASE_URL o'rnatilmagan yoki noto'g'ri. Neon → Connect oynasidagi manzilni bering.");
  process.exit(1);
}

const sql = neon(url);
const statements = [
  `CREATE TABLE IF NOT EXISTS invites (
    token text PRIMARY KEY,
    teacher_id text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    expires_at timestamptz NOT NULL,
    used_at timestamptz,
    used_by bigint
  )`,
  `CREATE TABLE IF NOT EXISTS subscribers (
    teacher_id text NOT NULL,
    chat_id bigint NOT NULL,
    username text,
    first_name text,
    created_at timestamptz NOT NULL DEFAULT now(),
    PRIMARY KEY (teacher_id, chat_id)
  )`,
  `CREATE TABLE IF NOT EXISTS settings (
    id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    send_time text NOT NULL DEFAULT '19:00',
    send_day text NOT NULL DEFAULT 'tomorrow',
    enabled boolean NOT NULL DEFAULT true,
    last_sent_date date
  )`,
  `INSERT INTO settings (id) VALUES (1) ON CONFLICT DO NOTHING`,
  `CREATE TABLE IF NOT EXISTS send_log (
    id serial PRIMARY KEY,
    at timestamptz NOT NULL DEFAULT now(),
    target_date date,
    sent int NOT NULL,
    skipped int NOT NULL,
    failed int NOT NULL
  )`,
];

try {
  for (const s of statements) await sql.query(s);
  console.log("Jadvallar tayyor");
} catch (err) {
  console.error("Migratsiya bajarilmadi:", err.message);
  process.exit(2);
}
