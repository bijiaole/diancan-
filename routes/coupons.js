const express = require('express');
const { Op } = require('sequelize');
const { Coupon, UserCoupon } = require('../models');
const { success, error } = require('../utils/response');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/coupons/available - 可用优惠券列表
router.get('/available', auth, async (req, res, next) => {
  try {
    const { store_id } = req.query;
    const where = { status: 1 };

    if (store_id) {
      where.store_id = store_id;
    }

    // 时间条件
    where[Op.or] = [
      { start_time: null },
      { start_time: { [Op.lte]: new Date() } }
    ];
    where[Op.or] = [
      { end_time: null },
      { end_time: { [Op.gte]: new Date() } }
    ];

    const coupons = await Coupon.findAll({
      where,
      order: [['amount', 'DESC']]
    });

    // 标记用户是否已领取
    const userCoupons = await UserCoupon.findAll({
      where: { user_id: req.userId },
      attributes: ['coupon_id']
    });
    const claimedCouponIds = new Set(userCoupons.map(uc => uc.coupon_id));

    const result = coupons.map(coupon => ({
      ...coupon.toJSON(),
      claimed: claimedCouponIds.has(coupon.id)
    }));

    success(res, result);
  } catch (err) {
    next(err);
  }
});

// GET /api/coupons/mine - 我的优惠券列表
router.get('/mine', auth, async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = { user_id: req.userId };
    if (status !== undefined) where.status = parseInt(status);

    const userCoupons = await UserCoupon.findAll({
      where,
      include: [{ model: Coupon }],
      order: [['created_at', 'DESC']]
    });

    success(res, userCoupons);
  } catch (err) {
    next(err);
  }
});

// POST /api/coupons/receive - 领取优惠券
router.post('/receive', auth, async (req, res, next) => {
  try {
    const { coupon_id } = req.body;

    const coupon = await Coupon.findByPk(coupon_id);
    if (!coupon || coupon.status !== 1) {
      return error(res, '优惠券不存在或已失效', 404);
    }

    // 检查是否已领取
    const existing = await UserCoupon.findOne({
      where: { user_id: req.userId, coupon_id }
    });

    if (existing) {
      return error(res, '您已领取过该优惠券', 400);
    }

    // 检查库存
    if (coupon.total_count > 0 && coupon.used_count >= coupon.total_count) {
      return error(res, '优惠券已领完', 400);
    }

    // 检查有效期
    if (coupon.end_time && new Date(coupon.end_time) < new Date()) {
      return error(res, '优惠券已过期', 400);
    }

    // 领取优惠券
    const userCoupon = await UserCoupon.create({
      user_id: req.userId,
      coupon_id,
      status: 0,
      expire_time: coupon.end_time
    });

    // 更新已领取数量
    await coupon.increment('used_count');

    success(res, userCoupon, '领取成功');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
