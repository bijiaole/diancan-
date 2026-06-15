const express = require('express');
const { Op } = require('sequelize');
const { Store, Category, Product, Sku, Review } = require('../models');
const { success, error, paginate } = require('../utils/response');
const { parsePagination } = require('../utils/helpers');
const { optionalAuth } = require('../middleware/auth');

const router = express.Router();

// 门店类型列表
const STORE_TYPES = ['全部', '快餐', '奶茶', '中餐', '日料', '生鲜', '烘焙'];

// GET /api/stores/types - 获取门店类型列表
router.get('/types', async (req, res) => {
  success(res, STORE_TYPES);
});

// GET /api/stores - 门店列表
router.get('/', async (req, res, next) => {
  try {
    const { page, pageSize, offset } = parsePagination(req.query);
    const { sort = 'sales', keyword, type } = req.query;

    const where = { status: 1 };

    // 按类型筛选
    if (type && type !== '全部') {
      where.type = type;
    }

    // 按关键词搜索
    if (keyword) {
      where.name = { [Op.like]: `%${keyword}%` };
    }

    // 排序方式
    let order = [['monthly_sales', 'DESC']];
    if (sort === 'rating') order = [['rating', 'DESC']];
    if (sort === 'sales') order = [['monthly_sales', 'DESC']];
    if (sort === 'delivery_fee') order = [['delivery_fee', 'ASC']];
    if (sort === 'min_order') order = [['min_order_amount', 'ASC']];

    const { count, rows } = await Store.findAndCountAll({
      where,
      order,
      limit: pageSize,
      offset
    });

    paginate(res, { count, rows, page, pageSize });
  } catch (err) {
    next(err);
  }
});

// GET /api/stores/:id - 门店详情
router.get('/:id', async (req, res, next) => {
  try {
    const store = await Store.findByPk(req.params.id);
    if (!store) {
      return error(res, '门店不存在', 404);
    }
    success(res, store);
  } catch (err) {
    next(err);
  }
});

// GET /api/stores/:id/categories - 门店分类列表
router.get('/:id/categories', async (req, res, next) => {
  try {
    const categories = await Category.findAll({
      where: { store_id: req.params.id, status: 1 },
      order: [['sort_order', 'ASC']]
    });
    success(res, categories);
  } catch (err) {
    next(err);
  }
});

// GET /api/stores/:id/products - 门店商品列表
router.get('/:id/products', async (req, res, next) => {
  try {
    const { category_id } = req.query;
    const where = { store_id: req.params.id, status: 1 };
    if (category_id) where.category_id = category_id;

    const products = await Product.findAll({
      where,
      include: [{ model: Sku, attributes: ['id', 'spec_name', 'price_diff', 'stock'] }],
      order: [['sort_order', 'ASC']]
    });
    success(res, products);
  } catch (err) {
    next(err);
  }
});

// GET /api/stores/:id/reviews - 门店评价列表
router.get('/:id/reviews', async (req, res, next) => {
  try {
    const { page, pageSize, offset } = parsePagination(req.query);

    const { count, rows } = await Review.findAndCountAll({
      where: { store_id: req.params.id },
      include: [{ model: require('../models/User'), attributes: ['id', 'nickname', 'avatar'] }],
      order: [['created_at', 'DESC']],
      limit: pageSize,
      offset
    });

    paginate(res, { count, rows, page, pageSize });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
