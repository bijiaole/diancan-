const express = require('express');
const jwt = require('jsonwebtoken');
const axios = require('axios');
const { User } = require('../models');
const { success, error } = require('../utils/response');
const { auth } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/login - 微信登录
router.post('/login', async (req, res, next) => {
  try {
    const { code } = req.body;
    if (!code) {
      return error(res, '缺少登录code', 400);
    }

    let openid;

    // 开发环境支持模拟登录
    if (process.env.NODE_ENV === 'development' && code === 'dev_mock_code') {
      openid = 'dev_mock_openid_' + Date.now();
      console.log('开发环境模拟登录:', openid);
    } else {
      // 调用微信接口获取openid
      try {
        const wxRes = await axios.get('https://api.weixin.qq.com/sns/jscode2session', {
          params: {
            appid: process.env.WX_APPID,
            secret: process.env.WX_SECRET,
            js_code: code,
            grant_type: 'authorization_code'
          }
        });

        openid = wxRes.data.openid;
        if (!openid) {
          console.error('微信登录失败:', wxRes.data);
          return error(res, '微信登录失败：' + (wxRes.data.errmsg || '未知错误'), 400);
        }
      } catch (wxErr) {
        console.error('微信接口调用失败:', wxErr.message);
        // 开发环境下使用模拟openid
        if (process.env.NODE_ENV === 'development') {
          openid = 'dev_fallback_openid_' + Date.now();
          console.log('使用开发环境备用openid:', openid);
        } else {
          return error(res, '微信登录服务异常', 500);
        }
      }
    }

    // 查找或创建用户
    let user = await User.findOne({ where: { openid } });
    if (!user) {
      user = await User.create({ openid });
    }

    // 确保用户有openid
    if (!user.openid) {
      await user.update({ openid });
    }

    // 生成JWT Token
    const token = jwt.sign(
      { id: user.id, openid: user.openid },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN }
    );

    console.log('登录成功:', { userId: user.id, openid: user.openid });

    success(res, {
      token,
      userInfo: {
        id: user.id,
        nickname: user.nickname,
        avatar: user.avatar,
        phone: user.phone
      }
    }, '登录成功');
  } catch (err) {
    console.error('登录接口异常:', err);
    next(err);
  }
});

// GET /api/auth/userInfo - 获取当前用户信息
router.get('/userInfo', auth, async (req, res) => {
  success(res, {
    id: req.user.id,
    nickname: req.user.nickname,
    avatar: req.user.avatar,
    phone: req.user.phone
  });
});

// PUT /api/auth/userInfo - 更新用户信息
router.put('/userInfo', auth, async (req, res, next) => {
  try {
    const { nickname, avatar, phone } = req.body;
    const updates = {};
    if (nickname !== undefined) updates.nickname = nickname;
    if (avatar !== undefined) updates.avatar = avatar;
    if (phone !== undefined) updates.phone = phone;

    await req.user.update(updates);
    success(res, {
      id: req.user.id,
      nickname: req.user.nickname,
      avatar: req.user.avatar,
      phone: req.user.phone
    }, '更新成功');
  } catch (err) {
    next(err);
  }
});

// GET /api/auth/debug - 调试接口（仅开发环境）
router.get('/debug', auth, async (req, res) => {
  if (process.env.NODE_ENV !== 'development') {
    return error(res, '仅开发环境可用', 403);
  }
  success(res, {
    userId: req.userId,
    user: {
      id: req.user.id,
      openid: req.user.openid,
      nickname: req.user.nickname,
      phone: req.user.phone
    },
    hasOpenid: !!req.user.openid
  });
});

module.exports = router;
