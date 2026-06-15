const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Review = sequelize.define('Review', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  order_id: {
    type: DataTypes.INTEGER.UNSIGNED,
    allowNull: false,
    unique: true,
    comment: '订单ID'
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
  rating: {
    type: DataTypes.TINYINT,
    allowNull: false,
    comment: '评分：1-5'
  },
  content: {
    type: DataTypes.TEXT,
    defaultValue: '',
    comment: '评价内容'
  },
  images: {
    type: DataTypes.JSON,
    defaultValue: [],
    comment: '评价图片'
  },
  reply: {
    type: DataTypes.TEXT,
    defaultValue: '',
    comment: '商家回复'
  }
}, {
  tableName: 'review'
});

module.exports = Review;
