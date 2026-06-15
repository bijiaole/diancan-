const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const UserCoupon = sequelize.define('UserCoupon', {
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
  coupon_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    comment: '优惠券ID'
  },
  status: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '状态：0-未使用 1-已使用 2-已过期'
  },
  used_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '使用时间'
  },
  expire_time: {
    type: DataTypes.DATE,
    defaultValue: null,
    comment: '过期时间'
  }
}, {
  tableName: 'user_coupon'
});

module.exports = UserCoupon;
