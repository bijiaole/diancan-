const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Product = sequelize.define('Product', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  store_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '所属门店ID'
  },
  category_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '所属分类ID'
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '商品名称'
  },
  image: {
    type: DataTypes.STRING(512),
    defaultValue: '',
    comment: '商品图片'
  },
  description: {
    type: DataTypes.TEXT,
    defaultValue: '',
    comment: '商品描述'
  },
  price: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '商品价格'
  },
  stock: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 999,
    comment: '库存数量'
  },
  sales: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 0,
    comment: '销量'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：0-下架 1-上架'
  },
  sort_order: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    comment: '排序权重'
  }
}, {
  tableName: 'product'
});

module.exports = Product;
