const express = require('express');
const { Cart, Product, Sku } = require('../models');
const { success, error } = require('../utils/response');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/cart - 获取购物车列表
router.get('/', auth, async (req, res, next) => {
  try {
    const { store_id } = req.query;
    const where = { user_id: req.userId };
    if (store_id) where.store_id = store_id;

    const cartItems = await Cart.findAll({
      where,
      include: [
        { model: Product, attributes: ['id', 'name', 'image', 'price', 'stock'] },
        { model: Sku, attributes: ['id', 'spec_name', 'price_diff', 'stock'] }
      ],
      order: [['created_at', 'DESC']]
    });

    // 计算每个商品的小计和总价
    let totalAmount = 0;
    const items = cartItems.map(item => {
      const price = parseFloat(item.Product.price) + (item.Sku ? parseFloat(item.Sku.price_diff) : 0);
      const subtotal = price * item.quantity;
      totalAmount += subtotal;
      return {
        id: item.id,
        product_id: item.product_id,
        sku_id: item.sku_id,
        quantity: item.quantity,
        product: item.Product,
        sku: item.Sku,
        price,
        subtotal
      };
    });

    success(res, { items, totalAmount });
  } catch (err) {
    next(err);
  }
});

// POST /api/cart - 添加商品到购物车
router.post('/', auth, async (req, res, next) => {
  try {
    const { store_id, product_id, sku_id, quantity = 1 } = req.body;

    // 验证商品是否存在
    const product = await Product.findByPk(product_id);
    if (!product || product.store_id !== store_id) {
      return error(res, '商品不存在', 404);
    }

    // 验证规格
    if (sku_id) {
      const sku = await Sku.findByPk(sku_id);
      if (!sku || sku.product_id !== product_id) {
        return error(res, '商品规格不存在', 404);
      }
    }

    // 检查购物车中是否已有相同商品
    const existingItem = await Cart.findOne({
      where: {
        user_id: req.userId,
        product_id,
        sku_id: sku_id || null
      }
    });

    if (existingItem) {
      // 增加数量
      existingItem.quantity += quantity;
      await existingItem.save();
      success(res, existingItem, '已更新数量');
    } else {
      // 新增购物车项
      const cartItem = await Cart.create({
        user_id: req.userId,
        store_id,
        product_id,
        sku_id: sku_id || null,
        quantity
      });
      success(res, cartItem, '已加入购物车');
    }
  } catch (err) {
    next(err);
  }
});

// PUT /api/cart/:id - 修改购物车商品数量
router.put('/:id', auth, async (req, res, next) => {
  try {
    const { quantity } = req.body;
    const cartItem = await Cart.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!cartItem) {
      return error(res, '购物车项不存在', 404);
    }

    if (quantity <= 0) {
      await cartItem.destroy();
      success(res, null, '已移除');
    } else {
      cartItem.quantity = quantity;
      await cartItem.save();
      success(res, cartItem, '已更新');
    }
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart/:id - 删除购物车商品
router.delete('/:id', auth, async (req, res, next) => {
  try {
    const cartItem = await Cart.findOne({
      where: { id: req.params.id, user_id: req.userId }
    });

    if (!cartItem) {
      return error(res, '购物车项不存在', 404);
    }

    await cartItem.destroy();
    success(res, null, '已删除');
  } catch (err) {
    next(err);
  }
});

// DELETE /api/cart - 清空购物车
router.delete('/', auth, async (req, res, next) => {
  try {
    const { store_id } = req.query;
    const where = { user_id: req.userId };
    if (store_id) where.store_id = store_id;

    await Cart.destroy({ where });
    success(res, null, '已清空购物车');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
