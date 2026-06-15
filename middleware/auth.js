const jwt = require('jsonwebtoken');
const { User } = require('../models');

// 演示token（仅开发环境）
const DEMO_TOKEN = 'admin_token_demo';

// JWT认证中间件
const auth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (!token) {
      return res.status(401).json({ code: 401, message: '未登录，请先登录' });
    }

    // 开发环境支持演示token
    if (process.env.NODE_ENV === 'development' && token === DEMO_TOKEN) {
      // 使用第一个用户或创建演示用户
      let user = await User.findOne();
      if (!user) {
        user = await User.create({ openid: 'demo_admin', nickname: '管理员' });
      }
      req.user = user;
      req.userId = user.id;
      return next();
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(decoded.id);

    if (!user) {
      return res.status(401).json({ code: 401, message: '用户不存在' });
    }

    // 确保用户有openid
    if (!user.openid) {
      console.warn('用户缺少openid:', { userId: user.id, decoded });
      // 如果token中有openid，更新到数据库
      if (decoded.openid) {
        await user.update({ openid: decoded.openid });
      }
    }

    req.user = user;
    req.userId = user.id;
    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ code: 401, message: 'Token无效' });
    }
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ code: 401, message: 'Token已过期' });
    }
    next(error);
  }
};

// 可选认证（不强制登录）
const optionalAuth = async (req, res, next) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findByPk(decoded.id);
      if (user) {
        req.user = user;
        req.userId = user.id;
      }
    }
  } catch (error) {
    // 忽略认证错误
  }
  next();
};

module.exports = { auth, optionalAuth };
