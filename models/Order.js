const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Order = sequelize.define('Order', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  order_no: {
    type: DataTypes.STRING(32),
    allowNull: false,
    unique: true,
    comment: '订单编号'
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
  address_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    defaultValue: null,
    comment: '收货地址ID'
  },
  address_snapshot: {
    type: DataTypes.JSON,
    defaultValue: null,
    comment: '地址快照'
  },
  total_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '订单总金额'
  },
  delivery_fee: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '配送费'
  },
  discount_amount: {
    type: DataTypes.DECIMAL(10, 2),
    defaultValue: 0,
    comment: '优惠金额'
  },
  pay_amount: {
    type: DataTypes.DECIMAL(10, 2),
    allowNull: false,
    comment: '实付金额'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '订单状态：0-待支付 1-已支付/待接单 2-制作中 3-配送中/待取餐 4-已完成 5-已取消 6-已退款'
  },
  pay_type: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '支付方式：1-微信支付'
  },
  delivery_type: {
    type: DataTypes.TINYINT,
    defaultValue: 1,
    comment: '配送方式：1-外卖配送 2-到店自取'
  },
  remark: {
    type: DataTypes.STRING(255),
    defaultValue: '',
    comment: '订单备注'
  },
  pay_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '支付时间'
  },
  cancel_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '取消时间'
  },
  complete_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '完成时间'
  }
}, {
  tableName: 'orders'
});

module.exports = Order;
