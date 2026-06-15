const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Store = sequelize.define('Store', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '门店名称'
  },
  type: {
    type: DataTypes.STRING(50),
    defaultValue: '快餐',
    comment: '门店类型：快餐、奶茶、中餐、日料、生鲜、烘焙'
  },
  logo: {
    type: DataTypes.STRING(512),
    defaultValue: '',
    comment: '门店Logo'
  },
  address: {
    type: DataTypes.STRING(255),
    defaultValue: '',
    comment: '门店地址'
  },
  phone: {
    type: DataTypes.STRING(20),
    defaultValue: '',
    comment: '联系电话'
  },
  business_hours: {
    type: DataTypes.STRING(100),
    defaultValue: '09:00-22:00',
    comment: '营业时间'
  },
  delivery_range: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 5000,
    comment: '配送范围（米）'
  },
  delivery_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '配送费'
  },
  min_order_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '起送价'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：0-休息 1-营业'
  },
  rating: {
    type: DataTypes.DECIMAL(2, 1),
    defaultValue: 5.0,
    comment: '评分'
  },
  monthly_sales: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 0,
    comment: '月销量'
  }
}, {
  tableName: 'store'
});

module.exports = Store;
