import express from 'express';
import config from '../config/index.js';
import recognitionRoutes from './routes/recognitionRoutes.js';
import rateLimiter from '../middlewares/rateLimiter.js';
import {attachWebSocketServer} from "./ws/server.js";
import * as http from "node:http";

const app = express();
const port =Number(process.env.PORT) || 3000;
const host=process.env.HOST;
const server=http.createServer(app);
app.use(express.json());
app.use(rateLimiter);

app.use('/api/recognition', recognitionRoutes);

attachWebSocketServer(server);

server.listen(port, host, () => {
    const baseUrl = host === '0.0.0.0' ? `http://localhost:${port}` : `http://${host}:${port}`;
    console.log(`Server HTTP running at ${baseUrl}`);
    console.log(`Server WebSocket running on ${baseUrl.replace('http', 'ws')}/ws`);
});
