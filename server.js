require('dotenv').config();
const express = require('express');
const cors = require('cors');
const redis = require('redis');

const app = express();
const PORT = process.env.PORT || 3000;
const KEY_PREFIX = process.env.KEY_PREFIX || 'student-app:item:';

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// Redis Client Setup
let redisClient;
let redisConnected = false;

async function initializeRedis() {
  try {
    redisClient = redis.createClient({
      socket: {
        host: process.env.REDIS_HOST || 'localhost',
        port: process.env.REDIS_PORT || 6379
      },
      password: process.env.REDIS_PASSWORD || undefined,
      database: process.env.REDIS_DB || 0
    });

    redisClient.on('connect', () => {
      console.log('✅ Redis client connected');
      redisConnected = true;
    });

    redisClient.on('error', (err) => {
      console.error('❌ Redis connection error:', err);
      redisConnected = false;
    });

    redisClient.on('end', () => {
      console.log('⚠️ Redis connection closed');
      redisConnected = false;
    });

    await redisClient.connect();
  } catch (error) {
    console.error('Failed to initialize Redis:', error);
    redisConnected = false;
  }
}

initializeRedis();

// Health Check Endpoint
app.get('/health', (req, res) => {
  res.json({
    status: redisConnected ? 'healthy' : 'unhealthy',
    redis: redisConnected ? 'connected' : 'disconnected',
    timestamp: new Date().toISOString()
  });
});

// Create Item
app.post('/items', async (req, res) => {
  try {
    const { id, name, description, value } = req.body;

    if (!id || !name || !value) {
      return res.status(400).json({ error: 'ID, name and value are required fields' });
    }

    const key = `${KEY_PREFIX}${id}`;

    const exists = await redisClient.exists(key);
    if (exists) {
      return res.status(409).json({ error: 'Product with this ID already exists' });
    }

    const product = {
      id,
      name,
      description: description || '',
      value: Number(value),
      createdAt: new Date().toISOString()
    };

    await redisClient.set(key, JSON.stringify(product));

    res.status(201).json(product);
  } catch (error) {
    console.error('Create item error:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Get All Items
app.get('/items', async (req, res) => {
  try {
    const keys = await redisClient.keys(`${KEY_PREFIX}*`);
    const items = [];

    for (const key of keys) {
      const data = await redisClient.get(key);
      if (data) {
        items.push(JSON.parse(data));
      }
    }

    items.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    
    res.json(items);
  } catch (error) {
    console.error('Get items error:', error);
    res.status(500).json({ error: 'Failed to retrieve products' });
  }
});

// Get Single Item
app.get('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const key = `${KEY_PREFIX}${id}`;

    const data = await redisClient.get(key);
    
    if (!data) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(JSON.parse(data));
  } catch (error) {
    console.error('Get item error:', error);
    res.status(500).json({ error: 'Failed to retrieve product' });
  }
});

// Update Item
app.put('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, description, value } = req.body;

    const key = `${KEY_PREFIX}${id}`;
    const existingData = await redisClient.get(key);

    if (!existingData) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const existing = JSON.parse(existingData);

    const updated = {
      ...existing,
      name: name || existing.name,
      description: description !== undefined ? description : existing.description,
      value: value !== undefined ? Number(value) : existing.value,
      updatedAt: new Date().toISOString()
    };

    await redisClient.set(key, JSON.stringify(updated));

    res.json(updated);
  } catch (error) {
    console.error('Update item error:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete Item
app.delete('/items/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const key = `${KEY_PREFIX}${id}`;

    const deleted = await redisClient.del(key);

    if (deleted === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.status(204).send();
  } catch (error) {
    console.error('Delete item error:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Export app for testing
module.exports = app;

// Only start server if this file is run directly
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📋 Health check: http://localhost:${PORT}/health`);
  });
}
