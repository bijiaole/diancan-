const express = require('express');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const { Order, OrderItem, OrderStatusLog, Cart, Product, Sku, Address, Store, UserCoupon, Coupon } = require('../models');
const { success, error, paginate } = require('../utils/response');
const { generateOrderNo, parsePagination } = require('../utils/helpers');
const { auth } = require('../middleware/auth');

const router = express.Router();

// GET /api/orders - 订单列表
router.get('/', auth, async (req, res, next) => {
  try {
    const { page, pageSize, offset } = parsePagination(req.query);
    const { status } = req.query;

    const where = { user_id: req.userId };
    if (status !== undefined && status !== '') {
      where.status = parseInt(status);
    }

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: Store, attributes: ['id', 'name', 'logo'] },
        { model: OrderItem }
      ],
      order: [['created_at', 'DESC']],
      limit: pageSize,
      offset
    });

    paginate(res, { count, rows, page, pageSize });
  } catch (err) {
    next(err);
  }
});

// GET /api/orders/:id - 订单详情
router.get('/:id', auth, async (req, res, next) => {
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [
        { model: Store, attributes: ['id', 'name', 'logo', 'phone', 'address'] },
        { model: OrderItem },
        { model: OrderStatusLog, order: [['created_at', 'ASC']] }
      ]
    });

    if (!order) {
      return error(res, '订单不存在', 404);
    }

    success(res, order);
  } catch (err) {
    next(err);
  }
});

// POST /api/orders - 创建订单
router.post('/', auth, async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { store_id, address_id, delivery_type = 1, remark = '', coupon_id, items: requestItems } = req.body;

    // 获取门店信息
    const store = await Store.findByPk(store_id, { transaction: t });
    if (!store) {
      await t.rollback();
      return error(res, '门店不存在', 404);
    }

    // 获取收货地址
    let addressSnapshot = null;
    if (delivery_type === 1 && address_id) {
      const address = await Address.findOne({
        where: { id: address_id, user_id: req.userId },
        transaction: t
      });
      if (!address) {
        await t.rollback();
        return error(res, '收货地址不存在', 404);
      }
      addressSnapshot = address.toJSON();
    }

    // 获取购物车商品（支持两种方式：前端传递或从数据库查询）
    let cartItems = [];

    if (requestItems && requestItems.length > 0) {
      // 方式1：前端直接传递商品列表
      for (const item of requestItems) {
        if (!item.product_id) {
          await t.rollback();
          return error(res, '商品ID不能为空', 400);
        }

        const product = await Product.findByPk(item.product_id, { transaction: t });
        if (!product) {
          await t.rollback();
          return error(res, `商品不存在(ID:${item.product_id})`, 400);
        }

        if (product.store_id !== parseInt(store_id)) {
          await t.rollback();
          return error(res, `商品${product.name}不属于该门店`, 400);
        }

        let sku = null;
        if (item.sku_id) {
          sku = await Sku.findByPk(item.sku_id, { transaction: t });
          if (!sku || sku.product_id !== product.id) {
            await t.rollback();
            return error(res, `商品${product.name}的规格不存在`, 400);
          }
        }

        const quantity = parseInt(item.quantity) || 1;
        if (quantity < 1) {
          await t.rollback();
          return error(res, '商品数量必须大于0', 400);
        }

        cartItems.push({
          product_id: product.id,
          sku_id: sku ? sku.id : null,
          quantity,
          Product: product,
          Sku: sku
        });
      }
    } else {
      // 方式2：从数据库购物车表查询
      cartItems = await Cart.findAll({
        where: { user_id: req.userId, store_id },
        include: [
          { model: Product },
          { model: Sku }
        ],
        transaction: t
      });
    }

    if (cartItems.length === 0) {
      await t.rollback();
      return error(res, '购物车为空，请先添加商品', 400);
    }

    // 计算订单金额
    let totalAmount = 0;
    const orderItems = [];

    for (const item of cartItems) {
      const product = item.Product;
      const sku = item.Sku;

      if (!product) {
        await t.rollback();
        return error(res, '商品数据异常', 400);
      }

      const price = parseFloat(product.price) + (sku ? parseFloat(sku.price_diff) : 0);
      const quantity = item.quantity || 1;
      const subtotal = price * quantity;
      totalAmount += subtotal;

      orderItems.push({
        product_id: item.product_id,
        sku_id: item.sku_id,
        product_name: product.name,
        product_image: product.image || '',
        sku_name: sku ? sku.spec_name : '',
        price,
        quantity,
        subtotal
      });

      // 扣减库存
      if (sku) {
        if (sku.stock < quantity) {
          await t.rollback();
          return error(res, `${product.name} 库存不足`, 400);
        }
        await Sku.decrement('stock', { by: quantity, where: { id: item.sku_id }, transaction: t });
      } else {
        if (product.stock < quantity) {
          await t.rollback();
          return error(res, `${product.name} 库存不足`, 400);
        }
        await Product.decrement('stock', { by: quantity, where: { id: item.product_id }, transaction: t });
      }
    }

    // 计算配送费
    const deliveryFee = delivery_type === 1 ? parseFloat(store.delivery_fee) : 0;

    // 计算优惠金额
    let discountAmount = 0;
    if (coupon_id) {
      const userCoupon = await UserCoupon.findOne({
        where: { id: coupon_id, user_id: req.userId, status: 0 },
        include: [{ model: Coupon }],
        transaction: t
      });

      if (userCoupon && userCoupon.Coupon) {
        const coupon = userCoupon.Coupon;
        if (parseFloat(coupon.min_amount) <= totalAmount) {
          if (coupon.type === 1) {
            // 满减
            discountAmount = parseFloat(coupon.amount);
          } else if (coupon.type === 3) {
            // 无门槛
            discountAmount = parseFloat(coupon.amount);
          }
          // 标记优惠券已使用
          await userCoupon.update({ status: 1, used_time: new Date() }, { transaction: t });
        }
      }
    }

    const payAmount = Math.max(0, totalAmount + deliveryFee - discountAmount);

    // 创建订单
    const order = await Order.create({
      order_no: generateOrderNo(),
      user_id: req.userId,
      store_id,
      address_id: address_id || null,
      address_snapshot: addressSnapshot,
      total_amount: totalAmount,
      delivery_fee: deliveryFee,
      discount_amount: discountAmount,
      pay_amount: payAmount,
      status: 0,
      delivery_type,
      remark
    }, { transaction: t });

    // 创建订单商品
    for (const item of orderItems) {
      await OrderItem.create({
        order_id: order.id,
        ...item
      }, { transaction: t });
    }

    // 记录状态日志
    await OrderStatusLog.create({
      order_id: order.id,
      from_status: -1,
      to_status: 0,
      operator: 'user',
      remark: '创建订单'
    }, { transaction: t });

    // 清空购物车
    await Cart.destroy({
      where: { user_id: req.userId, store_id },
      transaction: t
    });

    // 增加销量
    for (const item of orderItems) {
      await Product.increment('sales', { by: item.quantity, where: { id: item.product_id }, transaction: t });
    }

    await t.commit();

    success(res, order, '订单创建成功');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// POST /api/orders/:id/cancel - 取消订单
router.post('/:id/cancel', auth, async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId },
      include: [{ model: OrderItem }],
      transaction: t
    });

    if (!order) {
      await t.rollback();
      return error(res, '订单不存在', 404);
    }

    if (order.status !== 0) {
      await t.rollback();
      return error(res, '当前订单状态不可取消', 400);
    }

    // 恢复库存
    for (const item of order.OrderItems) {
      if (item.sku_id) {
        await Sku.increment('stock', { by: item.quantity, where: { id: item.sku_id }, transaction: t });
      } else {
        await Product.increment('stock', { by: item.quantity, where: { id: item.product_id }, transaction: t });
      }
    }

    // 更新订单状态
    await order.update({ status: 5, cancel_time: new Date() }, { transaction: t });

    // 记录状态日志
    await OrderStatusLog.create({
      order_id: order.id,
      from_status: 0,
      to_status: 5,
      operator: 'user',
      remark: '用户取消订单'
    }, { transaction: t });

    await t.commit();

    success(res, null, '订单已取消');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// POST /api/orders/:id/review - 评价订单
router.post('/:id/review', auth, async (req, res, next) => {
  try {
    const { rating, content = '', images = [] } = req.body;

    const order = await Order.findOne({
      where: { id: req.params.id, user_id: req.userId, status: 4 }
    });

    if (!order) {
      return error(res, '订单不存在或未完成', 404);
    }

    // 检查是否已评价
    const existingReview = await require('../models/Review').findOne({
      where: { order_id: order.id }
    });

    if (existingReview) {
      return error(res, '该订单已评价', 400);
    }

    const review = await require('../models/Review').create({
      order_id: order.id,
      user_id: req.userId,
      store_id: order.store_id,
      rating,
      content,
      images
    });

    success(res, review, '评价成功');
  } catch (err) {
    next(err);
  }
});

module.exports = router;
