const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Address = sequelize.define('Address', {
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
  name: {
    type: DataTypes.STRING(50),
    allowNull: false,
    comment: '联系人姓名'
  },
  phone: {
    type: DataTypes.STRING(20),
    allowNull: false,
    comment: '联系电话'
  },
  province: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '省份'
  },
  city: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '城市'
  },
  district: {
    type: DataTypes.STRING(50),
    defaultValue: '',
    comment: '区县'
  },
  detail: {
    type: DataTypes.STRING(255),
    allowNull: false,
    comment: '详细地址'
  },
  latitude: {
    type: DataTypes.DECIMAL(10, 7),
    defaultValue: null,
    comment: '纬度'
  },
  longitude: {
    type: DataTypes.DECIMAL(10, 7),
    defaultValue: null,
    comment: '经度'
  },
  is_default: {
    type: DataTypes.TINYINT,
    defaultValue: 0,
    comment: '是否默认地址：0-否 1-是'
  }
}, {
  tableName: 'address'
});

module.exports = Address;
