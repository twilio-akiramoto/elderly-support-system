const { createClient } = require('redis');
const Queue = require('bull');

// Intent: Redis connection for Bull Queue (background job processing)
// Critical for time-sensitive operations like emergency alert escalation
class RedisManager {
  constructor() {
    this.client = null;
    this.queues = {};
  }

  async connect() {
    const redisConfig = {
      host: process.env.REDIS_HOST || 'localhost',
      port: process.env.REDIS_PORT || 6379,
    };

    if (process.env.REDIS_PASSWORD) {
      redisConfig.password = process.env.REDIS_PASSWORD;
    }

    try {
      this.client = createClient({
        socket: {
          host: redisConfig.host,
          port: redisConfig.port
        },
        password: redisConfig.password
      });

      this.client.on('error', (err) => console.error('Redis Client Error:', err));

      await this.client.connect();
      console.log('✓ Redis connected');

      // Initialize Bull queues for background jobs
      this.initializeQueues(redisConfig);
    } catch (error) {
      console.warn('⚠️  Redis not available. Background jobs will not work:', error.message);
      this.client = null;
    }
  }

  initializeQueues(redisConfig) {
    // Critical: 60-second escalation for emergency alerts
    this.queues.alertEscalation = new Queue('alert-escalation', {
      redis: redisConfig
    });

    // Daily content delivery at 8 AM
    this.queues.dailyContent = new Queue('daily-content', {
      redis: redisConfig
    });

    // Visit reminders (24 hours before visit)
    this.queues.visitReminders = new Queue('visit-reminders', {
      redis: redisConfig
    });

    // Event reminders (1 week and 1 day before)
    this.queues.eventReminders = new Queue('event-reminders', {
      redis: redisConfig
    });

    console.log('✓ Bull queues initialized:', Object.keys(this.queues).join(', '));
  }

  getQueue(name) {
    if (!this.queues[name]) {
      throw new Error(`Queue "${name}" not found`);
    }
    return this.queues[name];
  }

  async close() {
    // Close all Bull queues
    for (const [name, queue] of Object.entries(this.queues)) {
      await queue.close();
    }

    // Close Redis client
    if (this.client) {
      await this.client.quit();
      console.log('✓ Redis connection closed');
    }
  }
}

module.exports = new RedisManager();
