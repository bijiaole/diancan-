const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const OrderStatusLog = sequelize.define('OrderStatusLog', {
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
  from_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '原状态'
  },
  to_status: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '新状态'
  },
  operator: {
    type: DataTypes.STRING(50),
    defaultValue: 'system',
    comment: '操作人'
  },
  remark: {
    type: DataTypes.STRING(255),
    defaultValue: '',
    comment: '备注'
  }
}, {
  tableName: 'order_status_log'
});

module.exports = OrderStatusLog;
