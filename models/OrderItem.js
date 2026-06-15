const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderItem = sequelize.define('OrderItem', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  order_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '订单ID'
  },
  product_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '商品ID'
  },
  sku_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: null,
    comment: '规格ID'
  },
  product_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '商品名称（快照）'
  },
  product_image: {
    type: DataTypes.STRING(512),
    defaultValue: '',
    comment: '商品图片（快照）'
  },
  sku_name: {
    type: DataTypes.STRING(100),
    defaultValue: '',
    comment: '规格名称（快照）'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '单价'
  },
  quantity: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '数量'
  },
  subtotal: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '小计金额'
  }
}, {
  tableName: 'order_item'
});

module.exports = OrderItem;
