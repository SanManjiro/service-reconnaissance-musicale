const express = require('express');
const config = require('../config');
const recognitionRoutes = require('./routes/recognitionRoutes');
const rateLimiter = require('../middlewares/rateLimiter');


const app = express();

app.use(express.json());
app.use(rateLimiter);


app.use('/api/recognition', recognitionRoutes);

app.listen(config.port, () => {
    console.log(`Server is running on port ${config.port}`);
});

module.exports = app;
