const { createClient } = require('redis');
require('dotenv').config();

const client = createClient({
  socket: {
    host: process.env.REDIS_HOST,
    port: process.env.REDIS_PORT
  },
  password: process.env.REDIS_PASSWORD || undefined
});

client.on('error', (err) => console.error('Redis连接错误:', err));
client.on('connect', () => console.log('Redis连接成功'));

const connectRedis = async () => {
  await client.connect();
};

module.exports = { redisClient: client, connectRedis };
