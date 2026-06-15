const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Sku = sequelize.define('Sku', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  product_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '所属商品ID'
  },
  spec_name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '规格名称（如：大杯/中杯/小杯）'
  },
  price_diff: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '价格差值（相对于基础价格）'
  },
  stock: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 999,
    comment: '库存数量'
  }
}, {
  tableName: 'sku'
});

module.exports = Sku;
