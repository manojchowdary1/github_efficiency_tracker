import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import dotenv from 'dotenv';
import { getDashboardData } from './src/controllers/dashboardController.js';
dotenv.config();
const { Pool } = pkg;
const app = express();
app.use(cors());
const port = 3000;
// Database Connection
const pool = new Pool({
  user: process.env.DB_USER,     
    host: process.env.DB_HOST,     
    database: process.env.DB_NAME,  
    password: process.env.DB_PASSWORD,
    port: process.env.DB_PORT,
});

const token = process.env.GITHUB_TOKEN; 
const repo = 'anomalyco/opencode';
// API Route - Dashboard Controller ni ikkade connect chesthunnamapp.get('/api/dashboard', async (req, res) => {
app.get('/api/dashboard', async (req, res) => {
    try {
    const finalResults = await getDashboardData(repo, token, pool);
    res.json(finalResults);
    } catch (error) {
    console.error("Error:", error.message);
    res.status(500).json({ error: "Internal Server Error" });
    }
});

app.listen(port, () => console.log(`Backend running on ${port}`));