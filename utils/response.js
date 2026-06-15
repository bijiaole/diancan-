// 统一响应格式
const success = (res, data = null, message = 'success') => {
  res.json({
    code: 200,
    message,
    data
  });
};

const error = (res, message = '服务器错误', code = 500) => {
  res.status(code).json({
    code,
    message,
    data: null
  });
};

const paginate = (res, { count, rows, page, pageSize }) => {
  res.json({
    code: 200,
    message: 'success',
    data: {
      list: rows,
      pagination: {
        total: count,
        page: parseInt(page),
        pageSize: parseInt(pageSize),
        totalPages: Math.ceil(count / pageSize)
      }
    }
  });
};

module.exports = { success, error, paginate };
