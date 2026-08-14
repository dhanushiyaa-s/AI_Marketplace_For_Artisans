const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const connectDB = require('./config/db');

// Load env vars
dotenv.config();

// Connect to database
connectDB().then(() => {
    const seedData = require('./utils/seeder');
    seedData();
});

const app = express();

// Body parser
app.use(express.json());

// Enable CORS
app.use(cors());

// Mount routers (we will create these shortly)
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/artisans', require('./routes/artisans'));
app.use('/api/products', require('./routes/products'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/orders', require('./routes/orders'));
// app.use('/api/reviews', require('./routes/reviews'));
app.use('/api/ai', require('./routes/ai')); // Proxy to Python AI microservice

// Root Route
app.get('/', (req, res) => {
    res.send('API is running...');
});

// Error handling middleware
const { errorHandler } = require('./middlewares/error');
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(
    PORT,
    console.log(`Server running on port ${PORT}`)
);
