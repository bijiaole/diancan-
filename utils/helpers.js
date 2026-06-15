const dayjs = require('dayjs');

// 生成订单号
const generateOrderNo = () => {
  const date = dayjs().format('YYYYMMDDHHmmss');
  const random = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `DC${date}${random}`;
};

// 生成随机字符串
const generateNonceStr = (length = 32) => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

// 分页参数处理
const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page) || 1);
  const pageSize = Math.min(100, Math.max(1, parseInt(query.pageSize) || 10));
  const offset = (page - 1) * pageSize;
  return { page, pageSize, offset };
};

// 金额转换（元转分）
const yuanToCent = (yuan) => {
  return Math.round(parseFloat(yuan) * 100);
};

// 金额转换（分转元）
const centToYuan = (cent) => {
  return (parseInt(cent) / 100).toFixed(2);
};

module.exports = {
  generateOrderNo,
  generateNonceStr,
  parsePagination,
  yuanToCent,
  centToYuan
};
