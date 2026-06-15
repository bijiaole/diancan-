const sequelize = require('../config/database');
const User = require('./User');
const Store = require('./Store');
const Category = require('./Category');
const Product = require('./Product');
const Sku = require('./Sku');
const Cart = require('./Cart');
const Address = require('./Address');
const Coupon = require('./Coupon');
const UserCoupon = require('./UserCoupon');
const Order = require('./Order');
const OrderItem = require('./OrderItem');
const OrderStatusLog = require('./OrderStatusLog');
const Review = require('./Review');

// 定义关联关系

// 用户 1:N 地址
User.hasMany(Address, { foreignKey: 'user_id' });
Address.belongsTo(User, { foreignKey: 'user_id' });

// 用户 1:N 购物车
User.hasMany(Cart, { foreignKey: 'user_id' });
Cart.belongsTo(User, { foreignKey: 'user_id' });

// 用户 1:N 订单
User.hasMany(Order, { foreignKey: 'user_id' });
Order.belongsTo(User, { foreignKey: 'user_id' });

// 用户 1:N 评价
User.hasMany(Review, { foreignKey: 'user_id' });
Review.belongsTo(User, { foreignKey: 'user_id' });

// 用户 1:N 用户优惠券
User.hasMany(UserCoupon, { foreignKey: 'user_id' });
UserCoupon.belongsTo(User, { foreignKey: 'user_id' });

// 门店 1:N 分类
Store.hasMany(Category, { foreignKey: 'store_id' });
Category.belongsTo(Store, { foreignKey: 'store_id' });

// 门店 1:N 商品
Store.hasMany(Product, { foreignKey: 'store_id' });
Product.belongsTo(Store, { foreignKey: 'store_id' });

// 门店 1:N 优惠券
Store.hasMany(Coupon, { foreignKey: 'store_id' });
Coupon.belongsTo(Store, { foreignKey: 'store_id' });

// 门店 1:N 订单
Store.hasMany(Order, { foreignKey: 'store_id' });
Order.belongsTo(Store, { foreignKey: 'store_id' });

// 门店 1:N 评价
Store.hasMany(Review, { foreignKey: 'store_id' });
Review.belongsTo(Store, { foreignKey: 'store_id' });

// 分类 1:N 商品
Category.hasMany(Product, { foreignKey: 'category_id' });
Product.belongsTo(Category, { foreignKey: 'category_id' });

// 商品 1:N 规格
Product.hasMany(Sku, { foreignKey: 'product_id' });
Sku.belongsTo(Product, { foreignKey: 'product_id' });

// 商品 1:N 购物车
Product.hasMany(Cart, { foreignKey: 'product_id' });
Cart.belongsTo(Product, { foreignKey: 'product_id' });

// 商品 1:N 订单商品
Product.hasMany(OrderItem, { foreignKey: 'product_id' });
OrderItem.belongsTo(Product, { foreignKey: 'product_id' });

// 规格 1:N 购物车
Sku.hasMany(Cart, { foreignKey: 'sku_id' });
Cart.belongsTo(Sku, { foreignKey: 'sku_id' });

// 订单 1:N 订单商品
Order.hasMany(OrderItem, { foreignKey: 'order_id' });
OrderItem.belongsTo(Order, { foreignKey: 'order_id' });

// 订单 1:N 订单状态日志
Order.hasMany(OrderStatusLog, { foreignKey: 'order_id' });
OrderStatusLog.belongsTo(Order, { foreignKey: 'order_id' });

// 订单 1:1 评价
Order.hasOne(Review, { foreignKey: 'order_id' });
Review.belongsTo(Order, { foreignKey: 'order_id' });

// 优惠券 1:N 用户优惠券
Coupon.hasMany(UserCoupon, { foreignKey: 'coupon_id' });
UserCoupon.belongsTo(Coupon, { foreignKey: 'coupon_id' });

module.exports = {
  sequelize,
  User,
  Store,
  Category,
  Product,
  Sku,
  Cart,
  Address,
  Coupon,
  UserCoupon,
  Order,
  OrderItem,
  OrderStatusLog,
  Review
};
