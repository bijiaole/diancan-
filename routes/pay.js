const express = require('express');
const crypto = require('crypto');
const axios = require('axios');
const xml2js = require('xml2js');
const { Order, OrderStatusLog } = require('../models');
const { success, error } = require('../utils/response');
const { generateNonceStr, yuanToCent } = require('../utils/helpers');
const { auth } = require('../middleware/auth');

const router = express.Router();

// 是否使用模拟支付（开发环境）
const USE_MOCK_PAY = process.env.NODE_ENV === 'development' || process.env.MOCK_PAY === 'true';

// POST /api/pay/unifiedorder - 统一下单
router.post('/unifiedorder', auth, async (req, res, next) => {
  try {
    const { order_id } = req.body;

    // 验证订单
    const order = await Order.findOne({
      where: { id: order_id, user_id: req.userId, status: 0 }
    });

    if (!order) {
      return error(res, '订单不存在或状态异常', 400);
    }

    console.log('统一下单:', {
      order_id: order.id,
      order_no: order.order_no,
      pay_amount: order.pay_amount,
      mock: USE_MOCK_PAY
    });

    // 模拟支付模式
    if (USE_MOCK_PAY) {
      const mockPrepayId = 'mock_prepay_' + Date.now();
      const timeStamp = Math.floor(Date.now() / 1000).toString();
      const nonceStr = generateNonceStr();

      console.log('【模拟支付】生成预支付单:', mockPrepayId);

      return success(res, {
        timeStamp,
        nonceStr,
        package: `prepay_id=${mockPrepayId}`,
        signType: 'MD5',
        paySign: 'MOCK_PAY_SIGN',
        isMock: true // 标识为模拟支付
      });
    }

    // 真实微信支付流程
    const openid = req.user.openid;
    if (!openid) {
      return error(res, '用户信息不完整，请重新登录', 400);
    }

    if (!process.env.WX_APPID || !process.env.WX_MCH_ID || !process.env.WX_API_KEY) {
      return error(res, '支付配置异常，请联系管理员', 500);
    }

    const nonceStr = generateNonceStr();
    const timeStamp = Math.floor(Date.now() / 1000).toString();
    const totalFee = yuanToCent(order.pay_amount);

    const params = {
      appid: process.env.WX_APPID,
      mch_id: process.env.WX_MCH_ID,
      nonce_str: nonceStr,
      body: `点餐订单-${order.order_no}`,
      out_trade_no: order.order_no,
      total_fee: totalFee,
      spbill_create_ip: req.ip || '127.0.0.1',
      notify_url: process.env.WX_NOTIFY_URL,
      trade_type: 'JSAPI',
      openid: openid
    };

    const sign = generateSign(params);
    params.sign = sign;

    const xmlBuilder = new xml2js.Builder({ rootName: 'xml', cdata: true, headless: true });
    const xmlData = xmlBuilder.buildObject(params);

    const wxRes = await axios.post('https://api.mch.weixin.qq.com/pay/unifiedorder', xmlData, {
      headers: { 'Content-Type': 'text/xml' }
    });

    let result;
    xml2js.parseString(wxRes.data, (err, res2) => {
      if (err) throw err;
      result = res2.xml;
    });

    if (result.return_code[0] === 'SUCCESS' && result.result_code[0] === 'SUCCESS') {
      const prepayId = result.prepay_id[0];
      const payParams = {
        timeStamp,
        nonceStr,
        package: `prepay_id=${prepayId}`,
        signType: 'MD5',
        paySign: generateSign({
          appId: process.env.WX_APPID,
          timeStamp,
          nonceStr,
          package: `prepay_id=${prepayId}`,
          signType: 'MD5'
        })
      };
      success(res, payParams);
    } else {
      const errMsg = result.return_msg?.[0] || result.err_code_des?.[0] || '未知错误';
      error(res, '微信下单失败：' + errMsg, 400);
    }
  } catch (err) {
    console.error('支付接口异常:', err);
    next(err);
  }
});

// POST /api/pay/mock-success - 模拟支付成功回调（仅开发环境）
router.post('/mock-success', auth, async (req, res, next) => {
  try {
    if (!USE_MOCK_PAY) {
      return error(res, '仅开发环境可用', 403);
    }

    const { order_id } = req.body;

    const order = await Order.findOne({
      where: { id: order_id, user_id: req.userId, status: 0 }
    });

    if (!order) {
      return error(res, '订单不存在或状态异常', 400);
    }

    console.log('【模拟支付】支付成功:', order.order_no);

    // 更新订单状态
    await order.update({
      status: 1,
      pay_time: new Date()
    });

    // 记录状态日志
    await OrderStatusLog.create({
      order_id: order.id,
      from_status: 0,
      to_status: 1,
      operator: 'mock_pay',
      remark: '模拟支付成功'
    });

    success(res, {
      order_id: order.id,
      order_no: order.order_no,
      status: 1
    }, '支付成功');
  } catch (err) {
    console.error('模拟支付回调异常:', err);
    next(err);
  }
});

// POST /api/pay/notify - 微信支付回调
router.post('/notify', async (req, res, next) => {
  try {
    const xmlData = req.body;

    xml2js.parseString(xmlData, async (err, result) => {
      if (err) {
        return res.send('<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[签名错误]]></return_msg></xml>');
      }

      const data = result.xml;

      // 验证签名
      const sign = data.sign[0];
      delete data.sign;

      const calculatedSign = generateSign(data);
      if (sign !== calculatedSign) {
        return res.send('<xml><return_code><![CDATA[FAIL]]></return_code><return_msg><![CDATA[签名错误]]></return_msg></xml>');
      }

      if (data.return_code[0] === 'SUCCESS' && data.result_code[0] === 'SUCCESS') {
        const orderNo = data.out_trade_no[0];

        // 更新订单状态
        const order = await Order.findOne({ where: { order_no: orderNo } });
        if (order && order.status === 0) {
          await order.update({
            status: 1,
            pay_time: new Date()
          });

          // 记录状态日志
          await OrderStatusLog.create({
            order_id: order.id,
            from_status: 0,
            to_status: 1,
            operator: 'system',
            remark: '支付成功'
          });
        }
      }

      res.send('<xml><return_code><![CDATA[SUCCESS]]></return_code><return_msg><![CDATA[OK]]></return_msg></xml>');
    });
  } catch (err) {
    next(err);
  }
});

// 生成微信支付签名
function generateSign(params) {
  const sortedKeys = Object.keys(params).sort();
  let stringA = '';
  for (const key of sortedKeys) {
    if (params[key] !== undefined && params[key] !== '' && params[key] !== null) {
      stringA += `${key}=${params[key]}&`;
    }
  }
  const stringSignTemp = stringA + `key=${process.env.WX_API_KEY}`;
  return crypto.createHash('md5').update(stringSignTemp).digest('hex').toUpperCase();
}

module.exports = router;
