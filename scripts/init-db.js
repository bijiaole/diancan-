/**
 * 数据库初始化脚本
 * 用法: node scripts/init-db.js
 */
require('dotenv').config({ path: '../.env' });
const { sequelize, Store, Category, Product, Sku, Coupon } = require('../models');

// 门店数据
const storesData = [
  {
    name: '美味快餐',
    type: '快餐',
    logo: '/uploads/stores/fast-food.png',
    address: '北京市朝阳区建国路88号',
    phone: '010-12345678',
    business_hours: '09:00-22:00',
    delivery_range: 5000,
    delivery_fee: 3,
    min_order_amount: 15,
    status: 1,
    rating: 4.8,
    monthly_sales: 1256,
    categories: [
      {
        name: '热销推荐',
        sort_order: 100,
        products: [
          { name: '招牌牛肉饭', price: 28, description: '精选澳洲牛肉，搭配秘制酱汁', sales: 523, skus: [{ name: '小份', diff: -5 }, { name: '标准', diff: 0 }, { name: '大份', diff: 5 }] },
          { name: '香辣鸡腿堡', price: 18, description: '香辣鸡腿，新鲜生菜', sales: 412 },
          { name: '红烧排骨饭', price: 25, description: '酱香浓郁，排骨软烂', sales: 389 }
        ]
      },
      {
        name: '主食',
        sort_order: 90,
        products: [
          { name: '蛋炒饭', price: 15, description: '粒粒分明，蛋香四溢', sales: 356 },
          { name: '扬州炒饭', price: 18, description: '火腿虾仁青豆鸡蛋', sales: 267 },
          { name: '酸辣粉', price: 12, description: '酸辣开胃，粉丝劲道', sales: 445 }
        ]
      },
      {
        name: '小吃',
        sort_order: 80,
        products: [
          { name: '薯条', price: 10, description: '金黄酥脆，配番茄酱', sales: 289 },
          { name: '鸡米花', price: 12, description: '外酥里嫩，一口一个', sales: 234 },
          { name: '烤肠', price: 5, description: '台式烤肠，香脆可口', sales: 567 }
        ]
      },
      {
        name: '饮品',
        sort_order: 70,
        products: [
          { name: '可乐', price: 5, description: '冰爽可口可乐', sales: 678, skus: [{ name: '中杯', diff: 0 }, { name: '大杯', diff: 3 }] },
          { name: '柠檬水', price: 8, description: '鲜榨柠檬，酸甜解渴', sales: 345 },
          { name: '奶茶', price: 10, description: '香浓奶茶，珍珠Q弹', sales: 456 }
        ]
      },
      {
        name: '套餐',
        sort_order: 60,
        products: [
          { name: '超值套餐A', price: 38, description: '招牌牛肉饭+薯条+可乐', sales: 198 },
          { name: '超值套餐B', price: 32, description: '香辣鸡腿堡+鸡米花+柠檬水', sales: 156 }
        ]
      }
    ],
    coupons: [
      { name: '新用户立减5元', type: 3, amount: 5, min_amount: 0 },
      { name: '满30减8', type: 1, amount: 8, min_amount: 30 },
      { name: '满50减15', type: 1, amount: 15, min_amount: 50 }
    ]
  },
  {
    name: '茶百道奶茶',
    type: '奶茶',
    logo: '/uploads/stores/tea.png',
    address: '北京市海淀区中关村大街1号',
    phone: '010-87654321',
    business_hours: '10:00-23:00',
    delivery_range: 3000,
    delivery_fee: 2,
    min_order_amount: 10,
    status: 1,
    rating: 4.9,
    monthly_sales: 2345,
    categories: [
      {
        name: '经典奶茶',
        sort_order: 100,
        products: [
          { name: '珍珠奶茶', price: 12, description: '经典珍珠奶茶，香浓醇厚', sales: 1234, skus: [{ name: '中杯', diff: 0 }, { name: '大杯', diff: 3 }] },
          { name: '椰果奶茶', price: 13, description: '椰果Q弹，奶茶香滑', sales: 876, skus: [{ name: '中杯', diff: 0 }, { name: '大杯', diff: 3 }] },
          { name: '红豆奶茶', price: 14, description: '软糯红豆，甜蜜滋味', sales: 654 }
        ]
      },
      {
        name: '水果茶',
        sort_order: 90,
        products: [
          { name: '杨枝甘露', price: 18, description: '芒果椰汁西米露', sales: 987, skus: [{ name: '中杯', diff: 0 }, { name: '大杯', diff: 4 }] },
          { name: '百香果茶', price: 15, description: '酸甜百香果，清爽解渴', sales: 765 },
          { name: '柠檬绿茶', price: 12, description: '鲜柠檬配绿茶', sales: 543 }
        ]
      },
      {
        name: '芝士奶盖',
        sort_order: 80,
        products: [
          { name: '芝士莓莓', price: 22, description: '芝士奶盖配草莓', sales: 678 },
          { name: '芝士芒果', price: 20, description: '芝士奶盖配芒果', sales: 543 },
          { name: '芝士葡萄', price: 21, description: '芝士奶盖配葡萄', sales: 432 }
        ]
      },
      {
        name: '季节限定',
        sort_order: 70,
        products: [
          { name: '生椰拿铁', price: 16, description: '生椰乳配咖啡', sales: 876 },
          { name: '西瓜波波', price: 14, description: '西瓜汁配波波', sales: 654 }
        ]
      }
    ],
    coupons: [
      { name: '新人首单立减3元', type: 3, amount: 3, min_amount: 0 },
      { name: '满25减5', type: 1, amount: 5, min_amount: 25 }
    ]
  },
  {
    name: '川味小馆',
    type: '中餐',
    logo: '/uploads/stores/sichuan.png',
    address: '北京市西城区西单北大街100号',
    phone: '010-11223344',
    business_hours: '11:00-21:30',
    delivery_range: 4000,
    delivery_fee: 4,
    min_order_amount: 20,
    status: 1,
    rating: 4.7,
    monthly_sales: 987,
    categories: [
      {
        name: '招牌川菜',
        sort_order: 100,
        products: [
          { name: '麻婆豆腐', price: 22, description: '麻辣鲜香，豆腐嫩滑', sales: 456 },
          { name: '回锅肉', price: 28, description: '蒜苗回锅肉，肥而不腻', sales: 389 },
          { name: '水煮鱼', price: 48, description: '麻辣水煮鱼，鲜嫩入味', sales: 234, skus: [{ name: '微辣', diff: 0 }, { name: '中辣', diff: 0 }, { name: '特辣', diff: 0 }] }
        ]
      },
      {
        name: '凉菜',
        sort_order: 90,
        products: [
          { name: '口水鸡', price: 26, description: '红油口水鸡，麻辣鲜香', sales: 345 },
          { name: '夫妻肺片', price: 24, description: '经典川味凉菜', sales: 278 },
          { name: '凉拌黄瓜', price: 8, description: '清爽开胃', sales: 567 }
        ]
      },
      {
        name: '主食',
        sort_order: 80,
        products: [
          { name: '担担面', price: 16, description: '麻辣担担面，花生碎点缀', sales: 456 },
          { name: '酸辣粉', price: 14, description: '重庆酸辣粉', sales: 389 },
          { name: '蛋炒饭', price: 12, description: '简单美味', sales: 234 }
        ]
      },
      {
        name: '汤品',
        sort_order: 70,
        products: [
          { name: '番茄蛋汤', price: 10, description: '酸甜开胃', sales: 345 },
          { name: '紫菜蛋花汤', price: 8, description: '清淡营养', sales: 234 }
        ]
      }
    ],
    coupons: [
      { name: '满40减10', type: 1, amount: 10, min_amount: 40 },
      { name: '满80减20', type: 1, amount: 20, min_amount: 80 }
    ]
  },
  {
    name: '日式拉面馆',
    type: '日料',
    logo: '/uploads/stores/ramen.png',
    address: '北京市东城区王府井大街200号',
    phone: '010-55667788',
    business_hours: '11:00-22:00',
    delivery_range: 3500,
    delivery_fee: 5,
    min_order_amount: 25,
    status: 1,
    rating: 4.6,
    monthly_sales: 756,
    categories: [
      {
        name: '经典拉面',
        sort_order: 100,
        products: [
          { name: '豚骨拉面', price: 32, description: '浓郁豚骨汤底，叉烧溏心蛋', sales: 567, skus: [{ name: '普通', diff: 0 }, { name: '大碗', diff: 8 }] },
          { name: '味噌拉面', price: 30, description: '味噌汤底，玉米海苔', sales: 345 },
          { name: '酱油拉面', price: 28, description: '清爽酱油汤底', sales: 234 }
        ]
      },
      {
        name: '小食',
        sort_order: 90,
        products: [
          { name: '日式煎饺', price: 18, description: '皮薄馅大，底部酥脆', sales: 345 },
          { name: '炸鸡块', price: 22, description: '外酥里嫩，配柠檬', sales: 278 },
          { name: '章鱼小丸子', price: 16, description: '外酥里糯，章鱼粒', sales: 234 }
        ]
      },
      {
        name: '饮品',
        sort_order: 80,
        products: [
          { name: '可尔必思', price: 8, description: '日本乳酸菌饮料', sales: 456 },
          { name: '抹茶拿铁', price: 15, description: '宇治抹茶配牛奶', sales: 234 }
        ]
      }
    ],
    coupons: [
      { name: '新店开业8折券', type: 2, amount: 0.8, min_amount: 0 }
    ]
  },
  {
    name: '水果生鲜',
    type: '生鲜',
    logo: '/uploads/stores/fruit.png',
    address: '北京市丰台区南三环西路50号',
    phone: '010-99887766',
    business_hours: '08:00-21:00',
    delivery_range: 6000,
    delivery_fee: 0,
    min_order_amount: 20,
    status: 1,
    rating: 4.5,
    monthly_sales: 1567,
    categories: [
      {
        name: '热门水果',
        sort_order: 100,
        products: [
          { name: '草莓(盒)', price: 25, description: '新鲜草莓，约300g', sales: 876 },
          { name: '车厘子(盒)', price: 58, description: '进口车厘子，约500g', sales: 456 },
          { name: '芒果(个)', price: 12, description: '海南芒果，香甜多汁', sales: 678 }
        ]
      },
      {
        name: '应季水果',
        sort_order: 90,
        products: [
          { name: '西瓜(半个)', price: 15, description: '沙瓤西瓜，约3斤', sales: 567 },
          { name: '葡萄(串)', price: 18, description: '巨峰葡萄，约1斤', sales: 345 },
          { name: '桃子(斤)', price: 8, description: '水蜜桃，香甜多汁', sales: 456 }
        ]
      },
      {
        name: '进口水果',
        sort_order: 80,
        products: [
          { name: '牛油果(个)', price: 10, description: '墨西哥牛油果', sales: 234 },
          { name: '蓝莓(盒)', price: 28, description: '新鲜蓝莓，约125g', sales: 345 },
          { name: '火龙果(个)', price: 12, description: '红心火龙果', sales: 278 }
        ]
      },
      {
        name: '果汁果切',
        sort_order: 70,
        products: [
          { name: '混合果切', price: 22, description: '5种水果拼盘', sales: 456 },
          { name: '鲜榨橙汁', price: 15, description: '现榨橙汁，无添加', sales: 345 }
        ]
      }
    ],
    coupons: [
      { name: '免配送费', type: 3, amount: 0, min_amount: 0 },
      { name: '满50减8', type: 1, amount: 8, min_amount: 50 }
    ]
  },
  {
    name: '烘焙工坊',
    type: '烘焙',
    logo: '/uploads/stores/bakery.png',
    address: '北京市朝阳区三里屯路100号',
    phone: '010-12348765',
    business_hours: '09:00-22:00',
    delivery_range: 4000,
    delivery_fee: 3,
    min_order_amount: 15,
    status: 1,
    rating: 4.8,
    monthly_sales: 890,
    categories: [
      {
        name: '面包',
        sort_order: 100,
        products: [
          { name: '法式长棍', price: 12, description: '外脆内软，麦香浓郁', sales: 345 },
          { name: '全麦吐司', price: 18, description: '健康全麦，切片装', sales: 456 },
          { name: '牛角包', price: 8, description: '黄油牛角包，层层酥脆', sales: 567 }
        ]
      },
      {
        name: '蛋糕',
        sort_order: 90,
        products: [
          { name: '提拉米苏', price: 38, description: '意式经典，咖啡风味', sales: 234 },
          { name: '草莓蛋糕', price: 42, description: '新鲜草莓，奶油蛋糕', sales: 345 },
          { name: '芝士蛋糕', price: 35, description: '浓郁芝士，入口即化', sales: 278 }
        ]
      },
      {
        name: '甜点',
        sort_order: 80,
        products: [
          { name: '马卡龙(6个)', price: 28, description: '法式马卡龙，6种口味', sales: 234 },
          { name: '泡芙(4个)', price: 16, description: '奶油泡芙，酥皮馅足', sales: 345 },
          { name: '蛋挞(4个)', price: 12, description: '葡式蛋挞，外酥里嫩', sales: 456 }
        ]
      },
      {
        name: '饮品',
        sort_order: 70,
        products: [
          { name: '美式咖啡', price: 15, description: '经典美式', sales: 345 },
          { name: '拿铁', price: 18, description: '意式拿铁', sales: 456 },
          { name: '热巧克力', price: 16, description: '浓郁可可', sales: 234 }
        ]
      }
    ],
    coupons: [
      { name: '满30减5', type: 1, amount: 5, min_amount: 30 },
      { name: '满60减12', type: 1, amount: 12, min_amount: 60 }
    ]
  }
];

const initDB = async () => {
  try {
    console.log('开始初始化数据库...');

    // 同步表结构
    await sequelize.sync({ force: true });
    console.log('数据库表结构已创建');

    // 插入示例数据
    console.log('插入示例数据...');

    for (const storeData of storesData) {
      // 创建门店
      const { categories, coupons, ...storeInfo } = storeData;
      const store = await Store.create(storeInfo);
      console.log(`门店已创建: ${store.name}`);

      // 创建分类和商品
      for (const catData of categories) {
        const { products, ...categoryInfo } = catData;
        const category = await Category.create({
          store_id: store.id,
          ...categoryInfo
        });

        // 创建商品
        for (const prodData of products) {
          const { skus, ...productInfo } = prodData;
          const product = await Product.create({
            store_id: store.id,
            category_id: category.id,
            image: `/uploads/products/${productInfo.name}.jpg`,
            stock: 999,
            ...productInfo
          });

          // 创建规格
          if (skus && skus.length > 0) {
            for (const sku of skus) {
              await Sku.create({
                product_id: product.id,
                spec_name: sku.name,
                price_diff: sku.diff,
                stock: 100
              });
            }
          }
        }
      }

      // 创建优惠券
      if (coupons && coupons.length > 0) {
        for (const couponData of coupons) {
          await Coupon.create({
            store_id: store.id,
            ...couponData,
            total_count: 1000,
            used_count: 0,
            start_time: new Date(),
            end_time: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
            status: 1
          });
        }
      }
    }

    console.log('\n数据库初始化完成！');
    console.log(`共创建 ${storesData.length} 个门店`);

    // 统计数据
    const storeCount = await Store.count();
    const categoryCount = await Category.count();
    const productCount = await Product.count();
    const skuCount = await Sku.count();
    const couponCount = await Coupon.count();

    console.log(`- 门店: ${storeCount}`);
    console.log(`- 分类: ${categoryCount}`);
    console.log(`- 商品: ${productCount}`);
    console.log(`- 规格: ${skuCount}`);
    console.log(`- 优惠券: ${couponCount}`);

    process.exit(0);
  } catch (err) {
    console.error('数据库初始化失败:', err);
    process.exit(1);
  }
};

initDB();
