# 作业 2 · 作品归档（前后端）

## 功能

- **后端**：Node.js + Express，只读连接 SQLite（`data/gallery.db`）。
- **数据**：`seed.js` 写入展览表 + 作品表（多组真实结构化字段，含城市、场馆、日期、馆藏号等）。
- **API**
  - `GET /api/health`
  - `GET /api/stats`
  - `GET /api/exhibitions`
  - `GET /api/exhibitions/:id/artworks`
- **前端**：`public/` 静态页，Fetch 以上 API 并渲染列表与卡片。

## 本地运行

```bash
cd hw2
npm install
npm run seed   # 首次或重置数据库
npm start
```

浏览器打开 <http://localhost:3000>。

## Docker

```bash
cd hw2
docker build -t vibe-hw2 .
docker run --rm -p 3000:3000 vibe-hw2
```

## Render 部署（推荐免费试跑）

1. 将本仓库推送到 GitHub（`wp0oml/-` 或你改名后的仓库）。
2. [Render](https://render.com/) → New → **Web Service** → 连接仓库。
3. **Root Directory** 填 `hw2`。
4. **Runtime**：Docker（本目录已含 `Dockerfile`）。
5. 创建完成后，把公网 `https://xxx.onrender.com` 填回课程提交文件中的 `assignment-2.website`。

## 作业文字记录

见 [WRITEUP.md](./WRITEUP.md)。
