require('dotenv').config();
const express = require('express');
const connectDB = require('./src/config/db');
const cors = require('cors');

const app = express();
app.use(express.json());

// Connect MongoDB
connectDB();
app.use(cors());
// Routes
app.use('/api', require('./src/routes'));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
