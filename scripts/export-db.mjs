// Neon'dagi barcha jadvallarni JSON fayllarga eksport qiladi (bir martalik zaxira).
// Ishga tushirish (ulanish manzili Neon → Connect oynasidan):
//   DATABASE_URL='postgresql://...' node scripts/export-db.mjs ~/Desktop/timetable-db-backup
import { mkdirSync, writeFileSync } from "node:fs";
import { neon } from "@neondatabase/serverless";

const url = process.env.DATABASE_URL;
const outDir = process.argv[2] || "db-backup";
if (!url?.startsWith("postgres")) {
  console.error("DATABASE_URL o'rnatilmagan yoki noto'g'ri. Neon → Connect oynasidagi manzilni bering.");
  process.exit(1);
}

const sql = neon(url);
try {
  const tables = await sql.query(
    `SELECT table_name FROM information_schema.tables WHERE table_schema = 'public' AND table_type = 'BASE TABLE' ORDER BY 1`,
  );
  mkdirSync(outDir, { recursive: true });
  const all = {};
  for (const { table_name } of tables) {
    const rows = await sql.query(`SELECT * FROM "${table_name}"`);
    all[table_name] = rows;
    writeFileSync(`${outDir}/${table_name}.json`, JSON.stringify(rows, null, 2));
    console.log(`${table_name}: ${rows.length} qator`);
  }
  writeFileSync(`${outDir}/all.json`, JSON.stringify({ exportedAt: new Date().toISOString(), tables: all }, null, 2));
  console.log(`Tayyor: ${outDir}`);
} catch (err) {
  console.error("Eksport qilib bo'lmadi:", err.message);
  process.exit(2);
}
