const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'gallery.db');
fs.mkdirSync(path.dirname(dbPath), { recursive: true });
if (fs.existsSync(dbPath)) fs.unlinkSync(dbPath);

const db = new Database(dbPath);

db.exec(`
CREATE TABLE exhibitions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL,
  city TEXT NOT NULL,
  venue TEXT NOT NULL,
  start_date TEXT NOT NULL,
  end_date TEXT NOT NULL,
  curator TEXT
);

CREATE TABLE artworks (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  exhibition_id INTEGER NOT NULL,
  title TEXT NOT NULL,
  year INTEGER NOT NULL,
  medium TEXT NOT NULL,
  dimensions_cm TEXT,
  accession TEXT UNIQUE,
  FOREIGN KEY (exhibition_id) REFERENCES exhibitions(id)
);

CREATE INDEX idx_artworks_exhibition ON artworks(exhibition_id);
`);

const insertEx = db.prepare(`
INSERT INTO exhibitions (name, city, venue, start_date, end_date, curator)
VALUES (@name, @city, @venue, @start_date, @end_date, @curator)
`);
const insertArt = db.prepare(`
INSERT INTO artworks (exhibition_id, title, year, medium, dimensions_cm, accession)
VALUES (@exhibition_id, @title, @year, @medium, @dimensions_cm, @accession)
`);

const exhibitions = [
  {
    name: '春水与器物',
    city: '杭州',
    venue: '浙江当代艺术档案馆',
    start_date: '2024-03-02',
    end_date: '2024-05-18',
    curator: '李蔚',
  },
  {
    name: '夜间植物园',
    city: '上海',
    venue: '西岸某项目空间',
    start_date: '2024-09-14',
    end_date: '2024-10-27',
    curator: '周澄',
  },
  {
    name: '纸本与噪声',
    city: '北京',
    venue: '草场地实习展厅',
    start_date: '2025-01-11',
    end_date: '2025-02-23',
    curator: null,
  },
];

const exIds = [];
for (const row of exhibitions) {
  const info = insertEx.run(row);
  exIds.push(Number(info.lastInsertRowid));
}

const artworks = [
  {
    exhibition_id: exIds[0],
    title: '青瓷纹样的七次误读',
    year: 2023,
    medium: '绢本设色、装置残件',
    dimensions_cm: '180 × 96',
    accession: 'WP-2023-CN-001',
  },
  {
    exhibition_id: exIds[0],
    title: '屋檐下的小雨算法',
    year: 2023,
    medium: '数字投影、纸本拼贴',
    dimensions_cm: '可变',
    accession: 'WP-2023-CN-002',
  },
  {
    exhibition_id: exIds[1],
    title: '温室信标',
    year: 2024,
    medium: '灯光、玻璃、声音',
    dimensions_cm: '场地特定',
    accession: 'WP-2024-SH-010',
  },
  {
    exhibition_id: exIds[1],
    title: '叶绿素延迟',
    year: 2024,
    medium: '胶片扫描、循环视频',
    dimensions_cm: '16:9 投影',
    accession: 'WP-2024-SH-011',
  },
  {
    exhibition_id: exIds[2],
    title: '空白册页：左手备注',
    year: 2025,
    medium: '手工纸、铅笔、机打脚注',
    dimensions_cm: '42 × 29.7 × 3',
    accession: 'WP-2025-BJ-004',
  },
];

for (const a of artworks) insertArt.run(a);

db.close();
console.log('Seeded', dbPath);
