const express = require('express');
const { Address } = require('../models');
const { success, error } = require('../utils/response');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/addresses - 地址列表
router.get('/', auth, async (req, res, next) => {
  try {
    const addresses = await Address.findAll({
      where: { user_id: req.userId },
      order: [['is_default', 'DESC'], ['created_at', 'DESC']]
    });
    success(res, addresses);
  } catch (err) {
    next(err);
  }
});

// GET /api/addresses/:id - 地址详情
router.get('/:id', auth, async (req, res, next) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!address) {
      return error(res, '地址不存在', 404);
    }

    success(res, address);
  } catch (err) {
    next(err);
  }
});

// POST /api/addresses - 新增地址
router.post('/', auth, async (req, res, next) => {
  try {
    const { name, phone, province, city, district, detail, latitude, longitude, is_default } = req.body;

    // 如果设为默认地址，先取消其他默认
    if (is_default) {
      await Address.update(
        { is_default: 0 },
        { where: { user_id: req.userId } }
      );
    }

    const address = await Address.create({
      user_id: req.userId,
      name,
      phone,
      province,
      city,
      district,
      detail,
      latitude,
      longitude,
      is_default: is_default ? 1 : 0
    });

    success(res, address, '添加成功');
  } catch (err) {
    next(err);
  }
});

// PUT /api/addresses/:id - 修改地址
router.put('/:id', auth, async (req, res, next) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!address) {
      return error(res, '地址不存在', 404);
    }

    const { name, phone, province, city, district, detail, latitude, longitude, is_default } = req.body;

    // 如果设为默认地址，先取消其他默认
    if (is_default && !address.is_default) {
      await Address.update(
        { is_default: 0 },
        { where: { user_id: req.userId, id: { [require('sequelize').Op.ne]: req.params.id } } }
      );
    }

    await address.update({
      name,
      phone,
      province,
      city,
      district,
      detail,
      latitude,
      longitude,
      is_default: is_default ? 1 : 0
    });

    success(res, address, '修改成功');
  } catch (err) {
    next(err);
  }
});

// DELETE /api/addresses/:id - 删除地址
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const address = await Address.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!address) {
      return error(res, '地址不存在', 404);
    }

    await address.destroy();
    success(res, null, '删除成功');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
