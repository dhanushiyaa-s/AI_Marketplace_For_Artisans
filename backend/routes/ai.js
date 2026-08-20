const express = require('express');
const router = express.Router();
const axios = require('axios');
const multer = require('multer');
const FormData = require('form-data');
const { protect } = require('../middlewares/auth');

const upload = multer();

// @desc    Proxy chat to AI Service
// @route   POST /api/ai/chat
// @access  Protected
router.post('/chat', protect, async (req, res) => {
  try {
    const { message, language } = req.body;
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

// @desc    Proxy translate to AI Service
// @route   POST /api/ai/translate
// @access  Protected
router.post('/translate', protect, async (req, res) => {
  try {
    const { text, source_language, target_language } = req.body;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/translate`, {
      text,
      source_language,
      target_language
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error proxying translate to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy speech-to-text to AI Service
// @route   POST /api/ai/speech-to-text
// @access  Protected
router.post('/speech-to-text', protect, upload.single('audio'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'No audio file uploaded' });
    }

    const form = new FormData();
    form.append('audio', req.file.buffer, {
      filename: req.file.originalname || 'audio.wav',
      contentType: req.file.mimetype || 'audio/wav'
    });
    form.append('language', req.body.language || 'en');

    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/speech-to-text`, form, {
      headers: {
        ...form.getHeaders()
      }
    });

    res.json(response.data);
  } catch (error) {
    console.error('Error proxying speech-to-text to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy text-to-speech to AI Service
// @route   POST /api/ai/text-to-speech
// @access  Protected
router.post('/text-to-speech', protect, async (req, res) => {
  try {
    const { text, language } = req.body;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/text-to-speech`, {
      text,
      language
    }, {
      responseType: 'stream'
    });

    res.setHeader('Content-Type', 'audio/mpeg');
    response.data.pipe(res);
  } catch (error) {
    console.error('Error proxying text-to-speech to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy similar-products to AI Service
// @route   POST /api/ai/similar-products
// @access  Protected
router.post('/similar-products', protect, async (req, res) => {
  try {
    const { product_text, candidates } = req.body;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/similar-products`, {
      product_text,
      candidates
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error proxying similar-products to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy semantic-search to AI Service
// @route   POST /api/ai/semantic-search
// @access  Protected
router.post('/semantic-search', protect, async (req, res) => {
  try {
    const { query, candidates } = req.body;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/semantic-search`, {
      query,
      candidates
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error proxying semantic-search to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

// @desc    Proxy generate-tags to AI Service
// @route   POST /api/ai/generate-tags
// @access  Protected
router.post('/generate-tags', protect, async (req, res) => {
  try {
    const { title, description, materials } = req.body;
    const response = await axios.post(`${process.env.AI_SERVICE_URL}/ai/generate-tags`, {
      title,
      description,
      materials
    });
    res.json(response.data);
  } catch (error) {
    console.error('Error proxying generate-tags to AI service:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to communicate with AI Service'
    });
  }
});

module.exports = router;
