import express from 'express';
import config from '../config/index.js';
import recognitionRoutes from './routes/recognitionRoutes.js';
import rateLimiter from '../middlewares/rateLimiter.js';

const app = express();

app.use(express.json());
app.use(rateLimiter);

app.use('/api/recognition', recognitionRoutes);

app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
});

export default app;
