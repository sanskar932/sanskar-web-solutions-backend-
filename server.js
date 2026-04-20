require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { sendWhatsAppAlert } = require('./whatsappService');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('MongoDB connected successfully'))
  .catch(err => console.error('MongoDB connection error:', err));

mongoose.connection.on('error', err => console.error('MongoDB connection error:', err));
mongoose.connection.on('disconnected', () => console.warn('MongoDB disconnected'));

// Lead Schema and Model
const leadSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true },
  phone: { type: String, required: true },
  service: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, default: 'New' }
}, { timestamps: true });

const Lead = mongoose.model('Lead', leadSchema);

// Routes
app.post('/api/v1/leads', async (req, res) => {
  try {
    const newLead = new Lead(req.body);
    await newLead.save();

    // Fire and forget WhatsApp alert
    sendWhatsAppAlert(newLead).catch(err => console.error('WhatsApp alert failed:', err));

    res.status(200).json({
      success: true,
      message: 'Lead saved successfully',
      lead: newLead
    });
  } catch (error) {
    console.error('Error saving lead:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to save lead',
      error: error.message
    });
  }
});

app.get('/api/v1/leads', async (req, res) => {
  const adminKey = req.headers['x-admin-key'];
  if (!adminKey || adminKey !== process.env.ADMIN_KEY) {
    return res.status(401).json({
      success: false,
      message: 'Unauthorized: Invalid or missing admin key'
    });
  }

  try {
    const leads = await Lead.find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      count: leads.length,
      leads
    });
  } catch (error) {
    console.error('Error fetching leads:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch leads',
      error: error.message
    });
  }
});

app.delete('/api/v1/session', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Session terminated'
  });
});

// Start server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Graceful shutdown
process.on('SIGTERM', () => {
  mongoose.connection.close(() => {
    console.log('MongoDB connection closed due to app termination');
    process.exit(0);
  });
});