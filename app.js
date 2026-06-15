require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { sequelize } = require('./models');
const { connectRedis } = require('./config/redis');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

// 路由导入
const authRoutes = require('./routes/auth');
const storeRoutes = require('./routes/stores');
const cartRoutes = require('./routes/cart');
const orderRoutes = require('./routes/orders');
const addressRoutes = require('./routes/addresses');
const couponRoutes = require('./routes/coupons');
const payRoutes = require('./routes/pay');
const adminRoutes = require('./routes/admin');

const app = express();
const PORT = process.env.PORT || 3000;

// ==================== 中间件 ====================

// 跨域配置
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));

// 解析请求体
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 微信支付回调需要解析XML
app.use('/api/pay/notify', express.raw({ type: 'text/xml' }));

// 静态文件服务
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// 请求日志
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.originalUrl}`);
  next();
});

// ==================== 路由 ====================

app.use('/api/auth', authRoutes);
app.use('/api/stores', storeRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/addresses', addressRoutes);
app.use('/api/coupons', couponRoutes);
app.use('/api/pay', payRoutes);
app.use('/api/admin', adminRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ code: 200, message: 'OK', timestamp: new Date().toISOString() });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ code: 404, message: '接口不存在' });
});

// 错误处理
app.use(errorHandler);

// ==================== 启动服务 ====================

const startServer = async () => {
  try {
    // 连接数据库
    await sequelize.authenticate();
    logger.info('数据库连接成功');

    // 同步数据库表结构（开发环境）
    if (process.env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('数据库表结构已同步');
    }

    // 连接Redis（可选）
    try {
      await connectRedis();
    } catch (err) {
      logger.warn('Redis连接失败，部分缓存功能不可用:', err.message);
    }

    // 启动HTTP服务
    app.listen(PORT, () => {
      logger.info(`服务器已启动，端口: ${PORT}`);
      logger.info(`环境: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (err) {
    logger.error('服务启动失败:', err);
    process.exit(1);
  }
};

startServer();

module.exports = app;
