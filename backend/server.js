require('dotenv').config();
const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.static('public')); // Serves our frontend UI files

// Connect to Database
connectDB();

// API Versioned Routes
app.use('/api/v1/auth', require('./routes/v1/authRoutes'));
app.use('/api/v1/tasks', require('./routes/v1/taskRoutes'));

// Start Server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🔥 Server ignition complete on port ${PORT}`));