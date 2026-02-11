import dotenv from 'dotenv';
import apiKeys from './api-keys.js';

dotenv.config();

export default {
    port: process.env.PORT || 3000,
    apiKeys
};
