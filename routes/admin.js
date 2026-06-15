const express = require('express');
const { Op } = require('sequelize');
const sequelize = require('../config/database');
const {
  Store, Category, Product, Sku, Order, OrderItem,
  OrderStatusLog, Coupon, User, Review
} = require('../models');
const { success, error, paginate } = require('../utils/response');
const { parsePagination } = require('../utils/helpers');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 管理员权限中间件
const adminAuth = async (req, res, next) => {
  // 简化处理：实际项目应有角色权限系统
  if (!req.user) {
    return error(res, '请先登录', 401);
  }
  next();
};

router.use(auth, adminAuth);

// ==================== 门店管理 ====================

// GET /api/admin/stores - 门店列表
router.get('/stores', async (req, res, next) => {
  try {
    const stores = await Store.findAll({ order: [['id', 'ASC']] });
    success(res, stores);
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/stores/:id - 更新门店信息
router.put('/stores/:id', async (req, res, next) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) return error(res, '门店不存在', 404);

    await store.update(req.body);
    success(res, store, '更新成功');
  } catch (err) {
    next(err);
  }
});

// ==================== 分类管理 ====================

// GET /api/admin/categories - 分类列表
router.get('/categories', async (req, res, next) => {
  try {
    const { store_id } = req.query;
    const where = {};
    if (store_id) where.store_id = parseInt(store_id);

    const categories = await Category.findAll({
      where,
      order: [['sort_order', 'ASC']]
    });
    success(res, categories);
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/categories - 新增分类
router.post('/categories', async (req, res, next) => {
  try {
    const category = await Category.create(req.body);
    success(res, category, '创建成功');
  } catch (err) {
    next(err);
  }
});

// PUT /api/admin/categories/:id - 更新分类
router.put('/categories/:id', async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return error(res, '分类不存在', 404);

    await category.update(req.body);
    success(res, category, '更新成功');
  } catch (err) {
    next(err);
  }
});

// DELETE /api/admin/categories/:id - 删除分类
router.delete('/categories/:id', async (req, res, next) => {
  try {
    const category = await Category.findByPk(req.params.id);
    if (!category) return error(res, '分类不存在', 404);

    await category.destroy();
    success(res, null, '删除成功');
  } catch (err) {
    next(err);
  }
});

// ==================== 商品管理 ====================

// GET /api/admin/products - 商品列表
router.get('/products', async (req, res, next) => {
  try {
    const { page, pageSize, offset } = parsePagination(req.query);
    const { store_id, category_id, keyword, status } = req.query;

    const where = {};
    if (store_id) where.store_id = parseInt(store_id);
    if (category_id) where.category_id = parseInt(category_id);
    if (status !== undefined && status !== '') where.status = parseInt(status);
    if (keyword) where.name = { [Op.like]: `%${keyword}%` };

    const { count, rows } = await Product.findAndCountAll({
      where,
      include: [
        { model: Category, attributes: ['id', 'name'] },
        { model: Sku }
      ],
      order: [['sort_order', 'ASC']],
      limit: pageSize,
      offset
    });

    paginate(res, { count, rows, page, pageSize });
  } catch (err) {
    next(err);
  }
});

// POST /api/admin/products - 新增商品
router.post('/products', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const { skus, ...productData } = req.body;
    const product = await Product.create(productData, { transaction: t });

    if (skus && skus.length > 0) {
      for (const sku of skus) {
        await Sku.create({ ...sku, product_id: product.id }, { transaction: t });
      }
    }

    await t.commit();
    success(res, product, '创建成功');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// PUT /api/admin/products/:id - 更新商品
router.put('/products/:id', async (req, res, next) => {
  const t = await sequelize.transaction();
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) {
      await t.rollback();
      return error(res, '商品不存在', 404);
    }

    const { skus, ...productData } = req.body;
    await product.update(productData, { transaction: t });

    // 更新规格
    if (skus) {
      // 删除旧规格
      await Sku.destroy({ where: { product_id: product.id }, transaction: t });
      // 创建新规格
      for (const sku of skus) {
        await Sku.create({ ...sku, product_id: product.id }, { transaction: t });
      }
    }

    await t.commit();
    success(res, product, '更新成功');
  } catch (err) {
    await t.rollback();
    next(err);
  }
});

// DELETE /api/admin/products/:id - 删除商品
router.delete('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id);
    if (!product) return error(res, '商品不存在', 404);

    await Sku.destroy({ where: { product_id: product.id } });
    await product.destroy();
    success(res, null, '删除成功');
  } catch (err) {
    next(err);
  }
});

// ==================== 订单管理 ====================

// GET /api/admin/orders - 订单列表
router.get('/orders', async (req, res, next) => {
  try {
    const { page, pageSize, offset } = parsePagination(req.query);
    const { status, store_id, keyword } = req.query;

    const where = {};
    if (status !== undefined && status !== '') where.status = parseInt(status);
    if (store_id) where.store_id = parseInt(store_id);
    if (keyword) where.order_no = { [Op.like]: `%${keyword}%` };

    const { count, rows } = await Order.findAndCountAll({
      where,
      include: [
        { model: User, attributes: ['id', 'nickname', 'phone'] },
        { model: Store, attributes: ['id', 'name'] },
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

// PUT /api/admin/orders/:id/status - 更新订单状态
router.put('/orders/:id/status', async (req, res, next) => {
  try {
    const { status, remark = '' } = req.body;
    const order = await Order.findByPk(req.params.id);
    if (!order) return error(res, '订单不存在', 404);

    const validTransitions = {
      1: [2, 5],  // 已支付 -> 制作中/取消
      2: [3],      // 制作中 -> 配送中
      3: [4],      // 配送中 -> 已完成
    };

    if (!validTransitions[order.status] || !validTransitions[order.status].includes(status)) {
      return error(res, '无效的状态变更', 400);
    }

    const updates = { status };
    if (status === 4) updates.complete_time = new Date();
    if (status === 5) updates.cancel_time = new Date();

    await order.update(updates);

    await OrderStatusLog.create({
      order_id: order.id,
      from_status: order.status,
      to_status: status,
      operator: 'admin',
      remark
    });

    success(res, order, '状态更新成功');
  } catch (err) {
    next(err);
  }
});

// ==================== 数据统计 ====================

// GET /api/admin/statistics/overview - 总览数据
router.get('/statistics/overview', async (req, res, next) => {
  try {
    const { store_id } = req.query;
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const whereClause = { status: { [Op.ne]: 5 } };
    const todayWhereClause = { ...whereClause, created_at: { [Op.gte]: today } };

    // 如果指定了门店，添加门店筛选
    if (store_id) {
      whereClause.store_id = parseInt(store_id);
      todayWhereClause.store_id = parseInt(store_id);
    }

    const [todayOrders, todayRevenue, totalOrders, totalRevenue] = await Promise.all([
      Order.count({ where: todayWhereClause }),
      Order.sum('pay_amount', { where: todayWhereClause }),
      Order.count({ where: whereClause }),
      Order.sum('pay_amount', { where: whereClause })
    ]);

    success(res, {
      todayOrders: todayOrders || 0,
      todayRevenue: parseFloat(todayRevenue) || 0,
      totalOrders: totalOrders || 0,
      totalRevenue: parseFloat(totalRevenue) || 0
    });
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/statistics/products - 商品销量排行
router.get('/statistics/products', async (req, res, next) => {
  try {
    const { store_id, limit = 10 } = req.query;
    const where = {};
    if (store_id) where.store_id = parseInt(store_id);

    const products = await Product.findAll({
      where,
      attributes: ['id', 'name', 'image', 'price', 'sales'],
      order: [['sales', 'DESC']],
      limit: parseInt(limit)
    });

    success(res, products);
  } catch (err) {
    next(err);
  }
});

// GET /api/admin/statistics/trend - 营收趋势
router.get('/statistics/trend', async (req, res, next) => {
  try {
    const { days = 7, store_id } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    startDate.setHours(0, 0, 0, 0);

    const whereClause = {
      created_at: { [Op.gte]: startDate },
      status: { [Op.ne]: 5 }
    };

    if (store_id) {
      whereClause.store_id = parseInt(store_id);
    }

    const orders = await Order.findAll({
      where: whereClause,
      attributes: [
        [sequelize.fn('DATE', sequelize.col('created_at')), 'date'],
        [sequelize.fn('COUNT', sequelize.col('id')), 'order_count'],
        [sequelize.fn('SUM', sequelize.col('pay_amount')), 'revenue']
      ],
      group: [sequelize.fn('DATE', sequelize.col('created_at'))],
      order: [[sequelize.fn('DATE', sequelize.col('created_at')), 'ASC']],
      raw: true
    });

    success(res, orders);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
