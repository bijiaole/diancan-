const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Coupon = sequelize.define('Coupon', {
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
  name: {
    type: DataTypes.STRING(100),
    allowNull: false,
    comment: '优惠券名称'
  },
  type: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '类型：1-满减 2-折扣 3-无门槛'
  },
  amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '优惠金额/折扣率'
  },
  min_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '最低消费金额'
  },
  total_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 0,
    comment: '发放总数（0-不限）'
  },
  used_count: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: 0,
    comment: '已使用数量'
  },
  start_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '开始时间'
  },
  end_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '结束时间'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '状态：0-禁用 1-启用'
  }
}, {
  tableName: 'coupon'
});

module.exports = Coupon;
