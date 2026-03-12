import type { ChecklistSection, ScoreBand, ScoreRule, Tier } from "../types";

export const checklistSections: ChecklistSection[] = [
  {
    id: "basic",
    title: "一、房屋基本信息",
    items: [
      {
        id: "house-type",
        label: "房型",
        details: [
          {
            id: "value",
            label: "选择房型",
            kind: "radio",
            options: [
              { id: "one-bedroom", label: "一室一厅" },
              { id: "partition", label: "隔断房" }
            ]
          }
        ]
      },
      {
        id: "area",
        label: "面积",
        details: [
          {
            id: "size",
            label: "面积（㎡）",
            kind: "number",
            placeholder: "如：42"
          }
        ]
      },
      {
        id: "floor",
        label: "楼层 / 总楼层",
        details: [
          {
            id: "current",
            label: "当前楼层",
            kind: "number",
            placeholder: "如：6"
          },
          {
            id: "total",
            label: "总楼层",
            kind: "number",
            placeholder: "如：18"
          }
        ]
      },
      {
        id: "orientation",
        label: "朝向（是否正南）",
        details: [
          {
            id: "value",
            label: "朝向判断",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "elevator",
        label: "有无电梯",
        details: [
          {
            id: "value",
            label: "电梯情况",
            kind: "radio",
            options: [
              { id: "yes", label: "有" },
              { id: "no", label: "无" }
            ]
          }
        ]
      },
      {
        id: "private-entry",
        label: "是否独门独户",
        details: [
          {
            id: "value",
            label: "独门独户",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "new-contract",
        label: "是否重新签合同 / 倾向重新签",
        details: [
          {
            id: "value",
            label: "重新签约",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "contract-with",
        label: "合同签约对象",
        details: [
          {
            id: "value",
            label: "签约对象",
            kind: "radio",
            options: [
              { id: "owner", label: "房东" },
              { id: "sublessor", label: "二房东" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "cost",
    title: "二、费用",
    items: [
      {
        id: "rent",
        label: "月租（可谈空间）",
        details: [
          {
            id: "value",
            label: "月租金额",
            kind: "number",
            placeholder: "如：3900"
          }
        ]
      },
      {
        id: "deposit",
        label: "押金 / 付款方式",
        details: [
          {
            id: "amount",
            label: "押金",
            kind: "text",
            placeholder: "如：押一"
          },
          {
            id: "payment",
            label: "付款方式",
            kind: "text",
            placeholder: "如：付一"
          }
        ]
      },
      {
        id: "agency-fee",
        label: "是否有中介费",
        details: [
          {
            id: "value",
            label: "中介费",
            kind: "radio",
            options: [
              { id: "yes", label: "有" },
              { id: "no", label: "无" }
            ]
          }
        ]
      },
      {
        id: "utility-rate",
        label: "民水民电",
        details: [
          {
            id: "value",
            label: "水电类型",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "gas-fee",
        label: "燃气费",
        details: [
          {
            id: "value",
            label: "燃气费说明",
            kind: "text",
            placeholder: "如：月租包 / 按表"
          }
        ]
      },
      {
        id: "property-fee",
        label: "物业费",
        details: [
          {
            id: "value",
            label: "物业费说明",
            kind: "text",
            placeholder: "如：房东付 / 200元"
          }
        ]
      },
      {
        id: "internet-fee",
        label: "网络费用",
        details: [
          {
            id: "value",
            label: "网络费说明",
            kind: "text",
            placeholder: "如：月租包 / 自装"
          }
        ]
      }
    ]
  },
  {
    id: "light-air",
    title: "三、采光与通风",
    items: [
      {
        id: "bedroom-sunlight",
        label: "卧室是否有直射阳光",
        details: [
          {
            id: "value",
            label: "直射阳光",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "living-window",
        label: "客厅是否有窗",
        details: [
          {
            id: "value",
            label: "客厅窗户",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "building-distance",
        label: "楼间距 / 是否遮挡",
        details: [
          {
            id: "value",
            label: "遮挡情况",
            kind: "radio",
            options: [
              { id: "clear", label: "无遮挡" },
              { id: "blocked", label: "有遮挡" }
            ]
          }
        ]
      },
      {
        id: "cross-ventilation",
        label: "是否有对流通风",
        details: [
          {
            id: "value",
            label: "通风情况",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "noise",
    title: "四、噪音",
    items: [
      {
        id: "main-road",
        label: "是否临主路",
        details: [
          {
            id: "value",
            label: "主路噪音",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "near-rail",
        label: "是否靠高架 / 地铁",
        details: [
          {
            id: "value",
            label: "高架 / 地铁",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "upstairs-noise",
        label: "楼上是否吵",
        details: [
          {
            id: "value",
            label: "楼上噪音",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "soundproof",
        label: "隔音情况",
        details: [
          {
            id: "value",
            label: "隔音评价",
            kind: "radio",
            options: [
              { id: "ok", label: "可以" },
              { id: "bad", label: "不可以" }
            ]
          }
        ]
      },
      {
        id: "night-noise",
        label: "夜晚环境（问租客）",
        details: [
          {
            id: "note",
            label: "夜晚情况",
            kind: "text",
            placeholder: "如：噪音情况"
          }
        ]
      }
    ]
  },
  {
    id: "layout",
    title: "五、房屋结构",
    items: [
      {
        id: "dark-living",
        label: "是否暗厅",
        details: [
          {
            id: "value",
            label: "暗厅",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "dark-kitchen",
        label: "是否暗厨",
        details: [
          {
            id: "value",
            label: "暗厨",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "closed-kitchen",
        label: "厨房是否封闭",
        details: [
          {
            id: "value",
            label: "厨房封闭",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "dry-wet",
        label: "卫生间是否干湿分离",
        details: [
          {
            id: "value",
            label: "干湿分离",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      },
      {
        id: "room-shape",
        label: "房间是否方正",
        details: [
          {
            id: "value",
            label: "房型规整",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "facility",
    title: "六、设施",
    items: [
      {
        id: "air-conditioner",
        label: "空调数量 / 是否正常",
        details: [
          {
            id: "count",
            label: "数量",
            kind: "number",
            placeholder: "如：2"
          },
          {
            id: "status",
            label: "状态",
            kind: "radio",
            options: [
              { id: "ok", label: "正常" },
              { id: "unknown", label: "待确认" },
              { id: "repair", label: "需维修" }
            ]
          }
        ]
      },
      {
        id: "washer",
        label: "洗衣机",
        details: [
          {
            id: "value",
            label: "洗衣机情况",
            kind: "radio",
            options: [
              { id: "ok", label: "有且正常" },
              { id: "bad", label: "有但异常" },
              { id: "none", label: "没有" }
            ]
          }
        ]
      },
      {
        id: "fridge",
        label: "冰箱",
        details: [
          {
            id: "value",
            label: "冰箱情况",
            kind: "radio",
            options: [
              { id: "ok", label: "有且正常" },
              { id: "bad", label: "有但异常" },
              { id: "none", label: "没有" }
            ]
          }
        ]
      },
      {
        id: "water-heater",
        label: "热水器",
        details: [
          {
            id: "value",
            label: "热水器情况",
            kind: "radio",
            options: [
              { id: "ok", label: "正常" },
              { id: "slow", label: "一般" },
              { id: "bad", label: "异常" }
            ]
          }
        ]
      },
      {
        id: "gas-stove",
        label: "燃气灶",
        details: [
          {
            id: "value",
            label: "燃气灶情况",
            kind: "radio",
            options: [
              { id: "ok", label: "正常" },
              { id: "bad", label: "异常" },
              { id: "none", label: "没有" }
            ]
          }
        ]
      },
      {
        id: "furniture",
        label: "家具是否齐全",
        details: [
          {
            id: "value",
            label: "家具配套",
            kind: "radio",
            options: [
              { id: "full", label: "齐全" },
              { id: "partial", label: "部分缺失" },
              { id: "poor", label: "较少" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "community",
    title: "七、小区环境",
    items: [
      {
        id: "hallway",
        label: "楼道卫生",
        details: [
          {
            id: "value",
            label: "卫生情况",
            kind: "radio",
            options: [
              { id: "clean", label: "干净" },
              { id: "normal", label: "一般" },
              { id: "bad", label: "较差" }
            ]
          }
        ]
      },
      {
        id: "crowded-rental",
        label: "是否有群租",
        details: [
          {
            id: "value",
            label: "群租情况",
            kind: "radio",
            options: [
              { id: "yes", label: "有" },
              { id: "no", label: "无" },
              { id: "unknown", label: "待确认" }
            ]
          }
        ]
      },
      {
        id: "food-delivery",
        label: "外卖 / 餐饮多不多",
        details: [
          {
            id: "value",
            label: "生活便利度",
            kind: "radio",
            options: [
              { id: "many", label: "很多" },
              { id: "normal", label: "一般" },
              { id: "few", label: "较少" }
            ]
          }
        ]
      },
      {
        id: "trash-distance",
        label: "垃圾点距离",
        details: [
          {
            id: "value",
            label: "垃圾点距离",
            kind: "text",
            placeholder: "如：楼下 / 50米"
          }
        ]
      }
    ]
  },
  {
    id: "commute",
    title: "八、通勤",
    items: [
      {
        id: "walk-subway",
        label: "小区到地铁步行时间",
        details: [
          {
            id: "value",
            label: "步行时间",
            kind: "number",
            placeholder: "如：8"
          }
        ]
      },
      {
        id: "subway-lines",
        label: "地铁线路",
        details: [
          {
            id: "value",
            label: "线路",
            kind: "text",
            placeholder: "如：10号线"
          }
        ]
      },
      {
        id: "rush-crowd",
        label: "高峰拥挤情况",
        details: [
          {
            id: "value",
            label: "拥挤程度",
            kind: "radio",
            options: [
              { id: "low", label: "可接受" },
              { id: "medium", label: "一般" },
              { id: "high", label: "很挤" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "sublet",
    title: "九、转租确认",
    items: [
      {
        id: "sublet-reason",
        label: "转租原因",
        details: [
          {
            id: "value",
            label: "原因",
            kind: "text",
            placeholder: "如：工作变动"
          }
        ]
      },
      {
        id: "landlord-agree",
        label: "房东是否同意",
        details: [
          {
            id: "value",
            label: "房东同意",
            kind: "radio",
            options: [
              { id: "yes", label: "同意" },
              { id: "no", label: "不同意" },
              { id: "unknown", label: "待确认" }
            ]
          }
        ]
      },
      {
        id: "deposit-transfer",
        label: "押金如何交接",
        details: [
          {
            id: "value",
            label: "交接方式",
            kind: "text",
            placeholder: "如：与上个租客线下交接"
          }
        ]
      },
      {
        id: "renew-contract",
        label: "是否重新签合同",
        details: [
          {
            id: "value",
            label: "重新签合同",
            kind: "radio",
            options: [
              { id: "yes", label: "是" },
              { id: "no", label: "否" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "repair",
    title: "十、维修与责任",
    items: [
      {
        id: "device-repair",
        label: "家电坏了谁负责",
        details: [
          {
            id: "value",
            label: "责任方",
            kind: "radio",
            options: [
              { id: "owner", label: "房东" },
              { id: "tenant", label: "租客" },
              { id: "split", label: "协商" }
            ]
          }
        ]
      },
      {
        id: "house-repair",
        label: "房屋维修责任",
        details: [
          {
            id: "value",
            label: "维修责任",
            kind: "text",
            placeholder: "如：结构问题房东负责"
          }
        ]
      },
      {
        id: "has-property",
        label: "是否有物业",
        details: [
          {
            id: "value",
            label: "物业情况",
            kind: "radio",
            options: [
              { id: "yes", label: "有" },
              { id: "no", label: "无" }
            ]
          }
        ]
      }
    ]
  },
  {
    id: "contract",
    title: "十一、合同条款",
    items: [
      {
        id: "lease-term",
        label: "租期（一年 / 可否短）",
        details: [
          {
            id: "value",
            label: "租期说明",
            kind: "text",
            placeholder: "如：一年起租，可谈短租"
          }
        ]
      },
      {
        id: "break-contract",
        label: "是否允许提前解约",
        details: [
          {
            id: "value",
            label: "提前解约",
            kind: "radio",
            options: [
              { id: "yes", label: "允许" },
              { id: "no", label: "不允许" },
              { id: "talk", label: "可协商" }
            ]
          }
        ]
      },
      {
        id: "sublet-allowed",
        label: "是否允许转租",
        details: [
          {
            id: "value",
            label: "转租条款",
            kind: "radio",
            options: [
              { id: "yes", label: "允许" },
              { id: "no", label: "不允许" },
              { id: "talk", label: "可协商" }
            ]
          }
        ]
      },
      {
        id: "break-condition",
        label: "提前解约条件",
        details: [
          {
            id: "value",
            label: "解约条件",
            kind: "text",
            placeholder: "如：提前30天通知，扣1个月押金"
          }
        ]
      }
    ]
  }
];

export const scoreRules: ScoreRule[] = [
  {
    id: "lighting",
    item: "采光",
    rule: "南向无遮挡、白天亮 -> 8-10；一般 -> 5-7；暗 -> 0-4"
  },
  {
    id: "quiet",
    item: "安静",
    rule: "小区安静、远离主路 -> 8-10；偶尔车声 -> 5-7；明显吵 -> 0-4"
  },
  {
    id: "commute",
    item: "通勤",
    rule: "<=30min -> 8-10；30-40min -> 5-7；>40min -> 0-4"
  },
  {
    id: "layout",
    item: "房屋结构",
    rule: "方正一室一厅 -> 8-10；小问题 -> 5-7；隔断 / 暗厅 -> 0-4"
  },
  {
    id: "condition",
    item: "房屋状态",
    rule: "家具电器好用 -> 8-10；一般 -> 5-7；明显老旧 -> 0-4"
  },
  {
    id: "price",
    item: "价格",
    rule: "<=3800 -> 9-10；3800-4000 -> 7-8；>4000 -> 5-6"
  }
];

export const scoreBands: ScoreBand[] = [
  { range: "50-60", label: "可以认真谈价" },
  { range: "40-49", label: "可以备选" },
  { range: "30-39", label: "不太值得" },
  { range: "<30", label: "直接放弃" }
];

export const tiers: Tier[] = [
  {
    id: "a-tier",
    title: "A 梯队",
    summary: "值得认真谈价 / 优先拿下",
    points: [
      "通勤 <=35 分钟",
      "卧室南向有阳光",
      "房型是正规一室一厅",
      "民水民电",
      "小区环境可接受",
      "噪音不明显",
      "租金 <=4000 或接近 4000",
      "评分 >=50 分时优先重点跟进"
    ]
  },
  {
    id: "b-tier",
    title: "B 梯队",
    summary: "可以作为备选",
    points: [
      "通勤 35-40 分钟",
      "采光一般",
      "房子较旧",
      "楼道环境一般",
      "价格 4000+",
      "继续看，但不急着决定"
    ]
  },
  {
    id: "c-tier",
    title: "C 梯队",
    summary: "直接放弃",
    points: [
      "采光差 / 北向",
      "隔断房",
      "商用电",
      "噪音明显",
      "小区环境差",
      "通勤 >40 分钟"
    ]
  }
];
