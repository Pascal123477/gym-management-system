// 1. Import the tools we installed
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

// 2. Initialize the Express app
const app = express();

// 3. Middleware (Settings)
// ✅ Added 'PUT' to methods because your Edit route uses router.put
app.use(cors({
  origin: ['http://localhost:8100', 'http://localhost:8101'], 
  methods: ['GET', 'POST', 'PATCH', 'DELETE', 'PUT'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  exposedHeaders: ['Content-Disposition'] 
})); 

app.use(express.json()); 
// ✅ Added urlencoded to help parse complex data objects
app.use(express.urlencoded({ extended: true }));

// --- ALL ROUTES IMPORTED ---
// 🛠️ Ensure the filename case matches exactly (memberRoutes vs memberroutes)
const memberRoutes = require('./routes/memberRoutes');
const subscriptionRoutes = require('./routes/subscriptionRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const authRoutes = require('./routes/authRoutes'); 
const paymentRoutes = require('./routes/paymentRoutes');
const managementRoutes = require('./routes/managementRoutes');
const reportRoutes = require('./routes/reportRoutes'); 
// ✅ NEW: Trainer and Class Management Routes
const trainerRoutes = require('./routes/trainerRoutes');
const classRoutes = require('./routes/classRoutes');

// 4. Basic "Test" Route
app.get('/', (req, res) => {
  res.send('Gym Management Server is Running!');
});

// --- ALL ROUTES PLUGGED IN ---
// ✅ These prefixes match your ApiService.ts baseUrl
app.use('/api/members', memberRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/auth', authRoutes); 
app.use('/api/payments', paymentRoutes);
app.use('/api/management', managementRoutes);
app.use('/api/reports', reportRoutes); 
// ✅ NEW: Plugged in Trainer and Class routes
app.use('/api/trainers', trainerRoutes);
app.use('/api/classes', classRoutes);

// 5. Connect to MongoDB
// 🛠️ PRO FIX: We changed 'gym_management' to 'gymDB' to match your .env and routes
const mongoURI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/gymDB';

mongoose.connect(mongoURI)
  .then(() => {
    console.log("✅ Success: Gym Database is connected!");
    // Log the active database name to be 100% sure
    console.log(`📡 Active Database: ${mongoose.connection.name}`);
  })
  .catch((err) => console.log("❌ Error: Could not connect to MongoDB", err));

// 🛠️ PRO DEBUGGER: Log every request to see if the Checkout hits the server
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} to ${req.url}`);
  next();
});

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 All Systems Go! Server running on port ${PORT}`);
});