const express = require('express');
const router = express.Router();
const axios = require('axios');
const { protect } = require('../middlewares/auth');

// @desc    Proxy chat to AI Service
// @route   POST /api/ai/chat
// @access  Protected
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, language } = req.body;
    
    // Proxy call to Python FastAPI service
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/chat`, {
      message,
      language
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error proxying chat to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy enhance description to AI Service
// @route   POST /api/ai/enhance-description
// @access  Protected
router.post('/enhance-description', protect, async (req, res) => {
  try {
    const { raw_english } = req.body;

    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/enhance-description`, {
      raw_english
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error proxying enhance-description to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

module.exports = router;
