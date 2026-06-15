const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Cart = sequelize.define('Cart', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  user_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '用户ID'
  },
  store_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '门店ID'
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
  quantity: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 1,
    comment: '数量'
  }
}, {
  tableName: 'cart'
});

module.exports = Cart;
