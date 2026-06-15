const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
  id: {
    type: DataTypes.INTEGER.UNSIGNED,
    autoIncrement: true,
    primaryKey: true
  },
  openid: {
    type: DataTypes.STRING(64),
    allowNull: false,
    unique: true,
    comment: '微信openid'
  },
  nickname: {
    type: DataTypes.STRING(64),
    defaultValue: '',
    comment: '用户昵称'
  },
  avatar: {
    type: DataTypes.STRING(512),
    defaultValue: '',
    comment: '用户头像URL'
  },
  phone: {
    type: DataTypes.STRING(20),
    defaultValue: '',
    comment: '手机号'
  }
}, {
  tableName: 'user'
});

module.exports = User;
