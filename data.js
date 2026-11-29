/* =========================================================
   LEAN 45 — plan, nutrition and seed data
   ========================================================= */
window.LEAN_DATA = (function () {
  "use strict";

  const PLAN = {
    mon: {
      key: "mon",
      label: "周一",
      code: "PUSH",
      name: "上肢推 · 胸肩三头",
      short: "上肢推",
      focus: "胸 / 肩 / 三头",
      type: "力量",
      duration: 50,
      kcal: 300,
      rpe: "7–8",
      equipment: "哑铃 2×8kg · 瑜伽垫",
      desc: "固定 8kg 下，用 3 秒离心、底部停顿和单侧动作把刺激做足。今天不追求力竭，保留 2 次余力。",
      warmup: [
        { name: "原地快走", detail: "2 分钟" },
        { name: "肩胛骨俯卧撑", detail: "2×10" },
        { name: "手臂绕环", detail: "2×10 / 方向" },
        { name: "墙壁滑行", detail: "1×10" }
      ],
      blocks: [
        {
          letter: "A",
          title: "主训练",
          exercises: [
            {
              name: "哑铃地板卧推",
              target: "胸 · 三头",
              sets: 4,
              reps: "10–12",
              rest: 75,
              tempo: "3-1-1",
              rpe: "7–8",
              cue: "仰卧屈膝，肩胛后缩下沉；肘部约 45° 下放，轻触地面后推起，顶端不锁死。",
              alt: "俯卧撑（手撑沙发）"
            },
            {
              name: "哑铃肩推",
              target: "肩 · 三头",
              sets: 4,
              reps: "10–12",
              rest: 75,
              tempo: "2-0-1",
              rpe: "7–8",
              cue: "坐姿或站姿，肋骨下沉、核心收紧；推到头顶正上方，不要用腰代偿。",
              alt: "半跪姿单臂推举"
            },
            {
              name: "俯卧撑",
              target: "胸 · 核心",
              sets: 3,
              reps: "8–15",
              rest: 60,
              tempo: "3-0-1",
              rpe: "8",
              cue: "身体一条直线，肘部向后 45°；标准太难就手撑沙发，太简单就脚垫高。",
              alt: "手撑沙发俯卧撑"
            },
            {
              name: "哑铃侧平举",
              target: "肩中束",
              sets: 3,
              reps: "12–15",
              rest: 45,
              tempo: "2-1-2",
              rpe: "8",
              cue: "肘微屈，像倒水一样把哑铃抬到肩高；不要耸肩、不要借力甩。",
              alt: "单臂侧平举"
            }
          ]
        },
        {
          letter: "B",
          title: "收尾 · 核心",
          exercises: [
            {
              name: "哑铃过头臂屈伸",
              target: "三头",
              sets: 3,
              reps: "12–15",
              rest: 45,
              tempo: "3-0-1",
              rpe: "7",
              cue: "双手托住一只哑铃，肘尖朝前；下放到后脑附近，保持大臂稳定。",
              alt: "窄距俯卧撑"
            },
            {
              name: "平板支撑",
              target: "核心",
              sets: 3,
              reps: "30–45 秒",
              rest: 45,
              tempo: "静态",
              rpe: "8",
              cue: "肘在肩下，臀部夹紧、肋骨下沉；宁可缩短时间，也不要塌腰。",
              alt: "跪姿平板"
            },
            {
              name: "死虫",
              target: "核心",
              sets: 3,
              reps: "10 / 侧",
              rest: 45,
              tempo: "慢速",
              rpe: "6",
              cue: "腰背贴地，对侧手脚缓慢伸展；呼气时伸展，腰部不离地。",
              alt: "鸟狗式"
            }
          ]
        }
      ],
      cooldown: [
        { name: "门框胸肌拉伸", detail: "2×30 秒 / 侧" },
        { name: "三头过头拉伸", detail: "2×30 秒 / 侧" },
        { name: "腹式呼吸", detail: "2 分钟" }
      ],
      note: "8kg 对卧推会偏轻。把下放控制在 3 秒，底部停 1 秒；第 3 周开始尝试单臂地板卧推。"
    },

    tue: {
      key: "tue",
      label: "周二",
      code: "LEGS A",
      name: "下肢 A · 蹲主导",
      short: "下肢 A",
      focus: "股四头 / 臀 / 核心",
      type: "力量",
      duration: 55,
      kcal: 350,
      rpe: "8",
      equipment: "哑铃 2×8kg · 瑜伽垫",
      desc: "蹲是今天的主线。用高脚杯深蹲和保加利亚分腿蹲，把 8kg 的负荷集中到单侧。",
      warmup: [
        { name: "原地高抬腿", detail: "2 分钟" },
        { name: "髋绕环", detail: "2×8 / 方向" },
        { name: "自重深蹲", detail: "2×12" },
        { name: "臀桥", detail: "2×12" }
      ],
      blocks: [
        {
          letter: "A",
          title: "主训练",
          exercises: [
            {
              name: "高脚杯深蹲",
              target: "股四头 · 臀",
              sets: 4,
              reps: "12–15",
              rest: 90,
              tempo: "3-1-1",
              rpe: "8",
              cue: "双手托哑铃贴胸，脚略比肩宽；屈髋屈膝下蹲，膝盖跟随脚尖，底部停 1 秒。",
              alt: "哑铃相扑深蹲"
            },
            {
              name: "保加利亚分腿蹲",
              target: "臀 · 股四头",
              sets: 3,
              reps: "8–10 / 腿",
              rest: 90,
              tempo: "3-1-1",
              rpe: "8",
              cue: "后脚搭在沙发或椅子上，前脚站稳；身体微前倾，前膝不内扣，下放到大腿接近平行。",
              alt: "反向箭步蹲"
            },
            {
              name: "哑铃罗马尼亚硬拉",
              target: "臀 · 腘绳肌",
              sets: 4,
              reps: "10–12",
              rest: 90,
              tempo: "3-1-1",
              rpe: "7–8",
              cue: "双哑铃贴腿，屈髋向后推臀，背部中立；感到大腿后侧拉长后起身，不要用腰拉。",
              alt: "单腿罗马尼亚硬拉"
            },
            {
              name: "单腿臀桥",
              target: "臀大肌",
              sets: 3,
              reps: "12–15 / 腿",
              rest: 60,
              tempo: "2-1-2",
              rpe: "7",
              cue: "上背靠地，单脚踩稳；顶端夹紧臀部停 1 秒，骨盆保持水平。",
              alt: "双脚臀桥"
            }
          ]
        },
        {
          letter: "B",
          title: "收尾",
          exercises: [
            {
              name: "站姿提踵",
              target: "小腿",
              sets: 3,
              reps: "15–20",
              rest: 45,
              tempo: "2-1-2",
              rpe: "8",
              cue: "前脚掌踩在书或台阶边缘，慢慢下放再踮起；顶端停 1 秒。",
              alt: "坐姿提踵"
            },
            {
              name: "死虫",
              target: "核心",
              sets: 3,
              reps: "10 / 侧",
              rest: 45,
              tempo: "慢速",
              rpe: "6",
              cue: "腰背贴地，对侧手脚缓慢伸展；呼气时伸展，腰部不离地。",
              alt: "鸟狗式"
            }
          ]
        }
      ],
      cooldown: [
        { name: "股四头拉伸", detail: "2×30 秒 / 侧" },
        { name: "髋屈肌拉伸", detail: "2×30 秒 / 侧" },
        { name: "小腿拉伸", detail: "2×30 秒 / 侧" }
      ],
      note: "如果保加利亚分腿蹲站不稳，先扶墙；膝盖有不适就换成反向箭步蹲，动作质量优先。"
    },

    wed: {
      key: "wed",
      label: "周三",
      code: "REST",
      name: "恢复日 · 快走与灵活性",
      short: "恢复",
      focus: "心肺 / 髋肩 / 恢复",
      type: "恢复",
      duration: 45,
      kcal: 190,
      rpe: "3–4",
      equipment: "瑜伽垫 · 室内空间",
      desc: "今天不练力量。把心率维持在能正常说话的程度，让髋、肩和胸椎恢复活动度。",
      warmup: [
        { name: "轻松踏步", detail: "3 分钟" },
        { name: "踝关节绕环", detail: "2×10 / 侧" }
      ],
      blocks: [
        {
          letter: "A",
          title: "低强度有氧",
          exercises: [
            {
              name: "室内快走 / 原地踏步",
              target: "心肺",
              sets: 1,
              reps: "30–35 分钟",
              rest: 0,
              tempo: "能说话",
              rpe: "3–4",
              cue: "保持均匀呼吸，能完整说一句话；如果住楼梯房，可以上下楼 10–15 分钟。",
              alt: "户外快走（天气允许时）"
            }
          ]
        },
        {
          letter: "B",
          title: "活动度",
          exercises: [
            {
              name: "世界最伟大拉伸",
              target: "髋 · 胸椎",
              sets: 2,
              reps: "5 / 侧",
              rest: 0,
              tempo: "慢速",
              rpe: "4",
              cue: "弓步向前，手肘向地面靠近，再向上打开胸椎；每个位置停 2 秒。",
              alt: "弓步髋屈肌拉伸"
            },
            {
              name: "90/90 髋部转换",
              target: "髋关节",
              sets: 2,
              reps: "8 / 侧",
              rest: 0,
              tempo: "慢速",
              rpe: "4",
              cue: "坐姿双腿呈 90/90，膝盖左右转换；不要用手硬掰，感到紧张就减小幅度。",
              alt: "仰卧穿针"
            },
            {
              name: "猫牛式",
              target: "脊柱",
              sets: 2,
              reps: "8",
              rest: 0,
              tempo: "呼吸引导",
              rpe: "3",
              cue: "吸气塌腰抬头，呼气拱背低头；动作跟着呼吸走，不要追求幅度。",
              alt: "婴儿式"
            },
            {
              name: "胸椎旋转",
              target: "胸椎 · 肩",
              sets: 2,
              reps: "8 / 侧",
              rest: 0,
              tempo: "慢速",
              rpe: "4",
              cue: "侧卧屈膝，上方手臂画圈打开胸椎；骨盆保持稳定。",
              alt: "坐姿胸椎旋转"
            }
          ]
        }
      ],
      cooldown: [
        { name: "靠墙深呼吸", detail: "2 分钟" },
        { name: "小腿靠墙拉伸", detail: "2×30 秒 / 侧" }
      ],
      note: "恢复日也算计划的一部分。如果睡眠不足或酸痛明显，今天只做 15–20 分钟散步和拉伸。"
    },

    thu: {
      key: "thu",
      label: "周四",
      code: "PULL",
      name: "上肢拉 · 背与握力",
      short: "上肢拉",
      focus: "背 / 后束 / 二头",
      type: "力量",
      duration: 50,
      kcal: 300,
      rpe: "8",
      equipment: "哑铃 2×8kg · 握力棒 30kg · 瑜伽垫",
      desc: "家里没有引体架，今天用划船、反向飞鸟和握力棒补足拉的力量。每一次都停 1 秒。",
      warmup: [
        { name: "原地快走", detail: "2 分钟" },
        { name: "肩胛后缩", detail: "2×12" },
        { name: "猫牛式", detail: "2×8" },
        { name: "轻重量划船", detail: "1×12" }
      ],
      blocks: [
        {
          letter: "A",
          title: "主训练",
          exercises: [
            {
              name: "单臂哑铃划船",
              target: "背阔 · 中背",
              sets: 4,
              reps: "10–12 / 侧",
              rest: 75,
              tempo: "3-1-2",
              rpe: "8",
              cue: "一手撑沙发，背部平直；肘部贴近身体向后拉，肩胛骨向后下方收，顶端停 1 秒。",
              alt: "俯身双哑铃划船"
            },
            {
              name: "俯身反向飞鸟",
              target: "后束 · 上背",
              sets: 3,
              reps: "12–15",
              rest: 60,
              tempo: "2-1-2",
              rpe: "8",
              cue: "屈髋俯身，背部中立；肘微屈向两侧打开，想象把肩胛骨夹在一起，不要耸肩。",
              alt: "俯卧 Y-T 抬臂"
            },
            {
              name: "哑铃弯举",
              target: "二头",
              sets: 3,
              reps: "10–12",
              rest: 60,
              tempo: "3-0-1",
              rpe: "8",
              cue: "肘固定在身体两侧，慢慢下放 3 秒；不要靠腰部摆动借力。",
              alt: "锤式弯举"
            },
            {
              name: "哑铃耸肩",
              target: "斜方肌",
              sets: 3,
              reps: "12–15",
              rest: 45,
              tempo: "2-1-2",
              rpe: "7",
              cue: "哑铃在身体两侧，肩胛骨垂直向上提，顶端停 1 秒；不要向前转圈。",
              alt: "农夫行走 30–40 秒"
            }
          ]
        },
        {
          letter: "B",
          title: "握力 · 核心",
          exercises: [
            {
              name: "握力棒",
              target: "前臂 · 握力",
              sets: 3,
              reps: "8–10 / 手",
              rest: 45,
              tempo: "慢速",
              rpe: "8",
              cue: "30kg 先求完整闭合；如果闭不上，做 10–15 秒静力保持或慢速负功，不要甩手腕。",
              alt: "静力握持"
            },
            {
              name: "超人式",
              target: "竖脊肌 · 臀",
              sets: 3,
              reps: "12",
              rest: 45,
              tempo: "2-1-2",
              rpe: "6",
              cue: "俯卧，手臂前伸；同时抬起手臂、胸和腿，顶端停 1 秒，颈部保持中立。",
              alt: "鸟狗式"
            },
            {
              name: "侧平板",
              target: "侧腹",
              sets: 3,
              reps: "20–30 秒 / 侧",
              rest: 45,
              tempo: "静态",
              rpe: "7",
              cue: "肘在肩下，髋部抬高，身体一条直线；不要塌腰或把髋向后坐。",
              alt: "跪姿侧平板"
            }
          ]
        }
      ],
      cooldown: [
        { name: "背阔肌拉伸", detail: "2×30 秒 / 侧" },
        { name: "前臂拉伸", detail: "2×30 秒 / 侧" },
        { name: "胸椎旋转", detail: "2×8 / 侧" }
      ],
      note: "8kg 划船很快会变轻。用 3 秒下放、顶端停 1 秒；第 4 周可以把背包放进哑铃训练。"
    },

    fri: {
      key: "fri",
      label: "周五",
      code: "LEGS B",
      name: "下肢 B · 髋主导",
      short: "下肢 B",
      focus: "臀 / 腘绳肌 / 单腿",
      type: "力量",
      duration: 55,
      kcal: 350,
      rpe: "8",
      equipment: "哑铃 2×8kg · 瑜伽垫 · 沙发",
      desc: "今天把重心放在髋铰链和单腿稳定。动作慢一点，感受臀部和大腿后侧发力。",
      warmup: [
        { name: "原地快走", detail: "2 分钟" },
        { name: "髋绕环", detail: "2×8 / 方向" },
        { name: "自重早安式", detail: "2×10" },
        { name: "动态弓步", detail: "2×6 / 侧" }
      ],
      blocks: [
        {
          letter: "A",
          title: "主训练",
          exercises: [
            {
              name: "哑铃反向箭步蹲",
              target: "臀 · 股四头",
              sets: 3,
              reps: "10 / 腿",
              rest: 90,
              tempo: "3-1-1",
              rpe: "8",
              cue: "哑铃垂在身体两侧，向后撤一大步；前脚掌发力回到站姿，膝盖不要内扣。",
              alt: "保加利亚分腿蹲"
            },
            {
              name: "单腿罗马尼亚硬拉",
              target: "臀 · 腘绳肌 · 平衡",
              sets: 3,
              reps: "8–10 / 腿",
              rest: 75,
              tempo: "3-1-1",
              rpe: "8",
              cue: "单脚站立，哑铃沿支撑腿下放，髋向后推；骨盆保持水平，感受大腿后侧拉长。",
              alt: "双腿罗马尼亚硬拉"
            },
            {
              name: "哑铃相扑深蹲",
              target: "臀内侧 · 股四头",
              sets: 4,
              reps: "12–15",
              rest: 90,
              tempo: "3-1-1",
              rpe: "8",
              cue: "双脚宽于肩、脚尖外展 15–30°；双手托一只哑铃，下蹲时膝盖对准脚尖。",
              alt: "高脚杯深蹲"
            },
            {
              name: "臀推",
              target: "臀大肌",
              sets: 3,
              reps: "12–15",
              rest: 75,
              tempo: "2-1-2",
              rpe: "8",
              cue: "上背靠沙发，哑铃放在髋部；顶端夹紧臀部停 1 秒，肋骨不要外翻。",
              alt: "单腿臀桥"
            }
          ]
        },
        {
          letter: "B",
          title: "收尾",
          exercises: [
            {
              name: "侧向弓步",
              target: "臀中肌 · 内收肌",
              sets: 3,
              reps: "10 / 侧",
              rest: 60,
              tempo: "2-0-1",
              rpe: "7",
              cue: "向侧方迈步，支撑腿屈膝、另一腿伸直；髋向后坐，脚尖朝前。",
              alt: "侧卧抬腿"
            },
            {
              name: "侧平板",
              target: "侧腹",
              sets: 3,
              reps: "20–30 秒 / 侧",
              rest: 45,
              tempo: "静态",
              rpe: "7",
              cue: "肘在肩下，髋部抬高，身体一条直线；不要塌腰或把髋向后坐。",
              alt: "跪姿侧平板"
            },
            {
              name: "站姿提踵",
              target: "小腿",
              sets: 3,
              reps: "15–20",
              rest: 45,
              tempo: "2-1-2",
              rpe: "8",
              cue: "前脚掌踩在书或台阶边缘，慢慢下放再踮起；顶端停 1 秒。",
              alt: "坐姿提踵"
            }
          ]
        }
      ],
      cooldown: [
        { name: "臀肌拉伸", detail: "2×30 秒 / 侧" },
        { name: "腘绳肌拉伸", detail: "2×30 秒 / 侧" },
        { name: "髋屈肌拉伸", detail: "2×30 秒 / 侧" }
      ],
      note: "单腿动作先求稳，再求幅度。扶墙完成也算数，不要为了加次数而失去骨盆稳定。"
    },

    sat: {
      key: "sat",
      label: "周六",
      code: "ENGINE",
      name: "全身代谢 · 短休息",
      short: "全身代谢",
      focus: "全身 / 心肺 / 核心",
      type: "代谢",
      duration: 45,
      kcal: 360,
      rpe: "8",
      equipment: "哑铃 2×8kg · 瑜伽垫",
      desc: "全身动作串起来，组间只休息 45–60 秒。心率会升高，但动作仍然要干净。",
      warmup: [
        { name: "原地快走", detail: "2 分钟" },
        { name: "开合跳", detail: "2×30 秒" },
        { name: "自重深蹲", detail: "2×12" },
        { name: "肩胛俯卧撑", detail: "2×8" }
      ],
      blocks: [
        {
          letter: "A",
          title: "代谢循环",
          exercises: [
            {
              name: "哑铃高脚杯深蹲",
              target: "腿 · 臀",
              sets: 4,
              reps: "12",
              rest: 60,
              tempo: "2-0-1",
              rpe: "7–8",
              cue: "哑铃贴胸，下蹲到大腿接近平行；起身时呼气，保持膝盖对准脚尖。",
              alt: "自重深蹲"
            },
            {
              name: "哑铃地板卧推",
              target: "胸 · 三头",
              sets: 4,
              reps: "10",
              rest: 60,
              tempo: "2-0-1",
              rpe: "7–8",
              cue: "下放轻触地面，推起时呼气；不要为了速度牺牲肩胛稳定。",
              alt: "俯卧撑"
            },
            {
              name: "单臂哑铃划船",
              target: "背 · 二头",
              sets: 4,
              reps: "12 / 侧",
              rest: 60,
              tempo: "2-1-2",
              rpe: "8",
              cue: "背部平直，肘贴身体向后拉；顶端停 1 秒，左右两侧次数保持一致。",
              alt: "俯身双哑铃划船"
            },
            {
              name: "哑铃罗马尼亚硬拉",
              target: "臀 · 腘绳肌",
              sets: 3,
              reps: "12",
              rest: 60,
              tempo: "2-0-1",
              rpe: "7–8",
              cue: "屈髋向后，哑铃贴腿下放；背部中立，感到大腿后侧拉长后起身。",
              alt: "单腿罗马尼亚硬拉"
            },
            {
              name: "哑铃肩推",
              target: "肩 · 三头",
              sets: 3,
              reps: "10",
              rest: 60,
              tempo: "2-0-1",
              rpe: "7",
              cue: "核心收紧，肋骨下沉；推到头顶正上方，不要过度挺腰。",
              alt: "半跪姿单臂推举"
            }
          ]
        },
        {
          letter: "B",
          title: "核心收尾",
          exercises: [
            {
              name: "平板支撑",
              target: "核心",
              sets: 3,
              reps: "40 秒",
              rest: 45,
              tempo: "静态",
              rpe: "8",
              cue: "肘在肩下，臀部夹紧、肋骨下沉；保持均匀呼吸。",
              alt: "跪姿平板"
            },
            {
              name: "登山跑",
              target: "核心 · 心肺",
              sets: 3,
              reps: "30 秒",
              rest: 45,
              tempo: "快速",
              rpe: "8",
              cue: "手在肩下，膝盖交替向胸口靠近；髋部不要上下跳动。",
              alt: "原地高抬腿"
            }
          ]
        }
      ],
      cooldown: [
        { name: "慢走", detail: "2 分钟" },
        { name: "全身拉伸", detail: "3 分钟" },
        { name: "腹式呼吸", detail: "1 分钟" }
      ],
      note: "如果今天状态差，把组间休息延长到 75 秒，或把每个动作减到 3 组；完成比硬撑重要。"
    },

    sun: {
      key: "sun",
      label: "周日",
      code: "FULL",
      name: "全身基础 · 技术与核心",
      short: "全身基础",
      focus: "全身 / 核心 / 技术",
      type: "力量",
      duration: 45,
      kcal: 280,
      rpe: "7",
      equipment: "哑铃 2×8kg · 瑜伽垫",
      desc: "用较低的容量收尾一周。每个动作都慢一点，检查膝盖、肩胛和呼吸，为下周蓄力。",
      warmup: [
        { name: "原地快走", detail: "2 分钟" },
        { name: "猫牛式", detail: "2×8" },
        { name: "自重深蹲", detail: "2×12" },
        { name: "肩胛俯卧撑", detail: "2×8" }
      ],
      blocks: [
        {
          letter: "A",
          title: "全身基础",
          exercises: [
            {
              name: "哑铃高脚杯深蹲",
              target: "腿 · 臀",
              sets: 3,
              reps: "12",
              rest: 75,
              tempo: "3-1-1",
              rpe: "7",
              cue: "哑铃贴胸，下蹲时膝盖跟随脚尖；底部停 1 秒，起身不要锁死膝盖。",
              alt: "自重深蹲"
            },
            {
              name: "哑铃地板卧推",
              target: "胸 · 三头",
              sets: 3,
              reps: "10",
              rest: 75,
              tempo: "3-1-1",
              rpe: "7",
              cue: "肩胛后缩下沉，肘部约 45°；下放 3 秒，轻触地面后推起。",
              alt: "俯卧撑"
            },
            {
              name: "单臂哑铃划船",
              target: "背 · 二头",
              sets: 3,
              reps: "12 / 侧",
              rest: 75,
              tempo: "3-1-2",
              rpe: "7",
              cue: "一手撑沙发，背部平直；肘贴身体向后拉，顶端停 1 秒。",
              alt: "俯身双哑铃划船"
            },
            {
              name: "臀桥",
              target: "臀大肌",
              sets: 3,
              reps: "15",
              rest: 60,
              tempo: "2-1-2",
              rpe: "7",
              cue: "双脚踩地，顶端夹紧臀部停 1 秒；肋骨不要外翻，用臀而不是腰发力。",
              alt: "单腿臀桥"
            }
          ]
        },
        {
          letter: "B",
          title: "核心",
          exercises: [
            {
              name: "侧平板",
              target: "侧腹",
              sets: 3,
              reps: "30 秒 / 侧",
              rest: 45,
              tempo: "静态",
              rpe: "7",
              cue: "肘在肩下，髋部抬高，身体一条直线；不要塌腰或把髋向后坐。",
              alt: "跪姿侧平板"
            },
            {
              name: "死虫",
              target: "核心",
              sets: 3,
              reps: "10 / 侧",
              rest: 45,
              tempo: "慢速",
              rpe: "6",
              cue: "腰背贴地，对侧手脚缓慢伸展；呼气时伸展，腰部不离地。",
              alt: "鸟狗式"
            },
            {
              name: "低冲击开合跳",
              target: "心肺",
              sets: 3,
              reps: "40 秒",
              rest: 45,
              tempo: "轻快",
              rpe: "6",
              cue: "左右点地代替跳跃，手臂配合摆动；落地轻，保持呼吸。",
              alt: "原地踏步"
            }
          ]
        }
      ],
      cooldown: [
        { name: "慢走", detail: "2 分钟" },
        { name: "全身拉伸", detail: "3 分钟" },
        { name: "腹式呼吸", detail: "1 分钟" }
      ],
      note: "今天不是冲重量的日子。动作质量优先；如果昨晚没睡好，减掉最后一组核心即可。"
    }
  };

  const MUSCLE_LABELS = {
    chest: "胸大肌",
    frontDelts: "三角肌前束",
    sideDelts: "三角肌中束",
    rearDelts: "三角肌后束",
    biceps: "肱二头肌",
    triceps: "肱三头肌",
    forearms: "前臂 / 握力",
    abs: "腹直肌",
    obliques: "腹斜肌",
    lowerBack: "竖脊肌",
    lats: "背阔肌",
    midBack: "菱形肌 / 中背",
    traps: "斜方肌",
    quads: "股四头肌",
    hamstrings: "腘绳肌",
    glutes: "臀大肌",
    calves: "小腿三头肌",
    adductors: "大腿内收肌",
    hipFlexors: "髂腰肌"
  };

  const MUSCLE_MAP = {
    "哑铃地板卧推": { primary: ["chest", "triceps"], secondary: ["frontDelts"] },
    "哑铃肩推": { primary: ["frontDelts", "triceps"], secondary: ["sideDelts", "chest"] },
    "俯卧撑": { primary: ["chest", "triceps"], secondary: ["frontDelts", "abs"] },
    "哑铃侧平举": { primary: ["sideDelts"], secondary: ["traps", "frontDelts"] },
    "哑铃过头臂屈伸": { primary: ["triceps"], secondary: ["frontDelts"] },
    "平板支撑": { primary: ["abs"], secondary: ["obliques", "lowerBack", "glutes"] },
    "死虫": { primary: ["abs"], secondary: ["obliques", "hipFlexors"] },
    "高脚杯深蹲": { primary: ["quads", "glutes"], secondary: ["adductors", "abs", "lowerBack"] },
    "哑铃高脚杯深蹲": { primary: ["quads", "glutes"], secondary: ["adductors", "abs", "lowerBack"] },
    "保加利亚分腿蹲": { primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors", "abs"] },
    "哑铃罗马尼亚硬拉": { primary: ["hamstrings", "glutes"], secondary: ["lowerBack", "forearms"] },
    "单腿罗马尼亚硬拉": { primary: ["hamstrings", "glutes"], secondary: ["lowerBack", "abs", "forearms"] },
    "单腿臀桥": { primary: ["glutes"], secondary: ["hamstrings", "abs"] },
    "臀桥": { primary: ["glutes"], secondary: ["hamstrings", "abs"] },
    "臀推": { primary: ["glutes"], secondary: ["hamstrings", "abs"] },
    "站姿提踵": { primary: ["calves"], secondary: [] },
    "室内快走 / 原地踏步": { primary: ["quads", "calves"], secondary: ["glutes", "hamstrings"] },
    "单臂哑铃划船": { primary: ["lats", "midBack"], secondary: ["biceps", "rearDelts", "forearms"] },
    "俯身反向飞鸟": { primary: ["rearDelts"], secondary: ["midBack", "traps"] },
    "哑铃弯举": { primary: ["biceps"], secondary: ["forearms"] },
    "哑铃耸肩": { primary: ["traps"], secondary: ["forearms"] },
    "握力棒": { primary: ["forearms"], secondary: [] },
    "超人式": { primary: ["lowerBack", "glutes"], secondary: ["hamstrings", "midBack"] },
    "侧平板": { primary: ["obliques"], secondary: ["abs", "glutes"] },
    "哑铃反向箭步蹲": { primary: ["quads", "glutes"], secondary: ["hamstrings", "adductors", "abs"] },
    "哑铃相扑深蹲": { primary: ["glutes", "adductors"], secondary: ["quads", "hamstrings"] },
    "侧向弓步": { primary: ["adductors", "glutes"], secondary: ["quads", "hamstrings"] },
    "登山跑": { primary: ["abs"], secondary: ["hipFlexors", "quads", "frontDelts"] },
    "低冲击开合跳": { primary: ["calves", "quads"], secondary: ["glutes", "abs"] },
    "世界最伟大拉伸": { primary: [], secondary: [] },
    "90/90 髋部转换": { primary: [], secondary: [] },
    "猫牛式": { primary: [], secondary: [] },
    "胸椎旋转": { primary: [], secondary: [] }
  };

  // Attach stable IDs and totals.
  const DAY_ORDER = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
  DAY_ORDER.forEach(function (key) {
    const session = PLAN[key];
    const all = [];
    session.blocks.forEach(function (block) {
      block.exercises.forEach(function (exercise) {
        all.push(exercise);
      });
    });
    all.forEach(function (exercise, index) {
      const muscles = MUSCLE_MAP[exercise.name] || { primary: [], secondary: [] };
      exercise.id = key + "-" + (index + 1);
      exercise.day = key;
      exercise.num = index + 1;
      exercise.primary = muscles.primary.slice();
      exercise.secondary = muscles.secondary.slice();
    });
    session.exercises = all;
    session.totalSets = all.reduce(function (sum, exercise) {
      return sum + exercise.sets;
    }, 0);
  });

  const WEEK_BLOCKS = [
    {
      week: "第 1 周",
      tag: "适应",
      volume: "每个动作 3 组",
      effort: "RPE 7，留 3 次余力",
      rest: "75–90 秒",
      note: "先把动作做标准，记录每组次数。不要因为 8kg 轻就加速。"
    },
    {
      week: "第 2 周",
      tag: "加量",
      volume: "主项 +1 组",
      effort: "RPE 7–8，留 2 次余力",
      rest: "75 秒",
      note: "在动作不变形的前提下，每组比上周多 1–2 次。"
    },
    {
      week: "第 3 周",
      tag: "强度",
      volume: "维持组数",
      effort: "RPE 8，留 1–2 次余力",
      rest: "60–75 秒",
      note: "加入 3 秒离心、底部停顿或单侧动作；腿部可背包装书增加负荷。"
    },
    {
      week: "第 4 周",
      tag: "减载",
      volume: "组数减 30–40%",
      effort: "RPE 6，轻松完成",
      rest: "90 秒",
      note: "让关节和神经系统恢复。保持散步与蛋白质，不做力竭组。"
    }
  ];

  const PRINCIPLES = [
    {
      num: "01",
      title: "渐进超负荷",
      text: "8kg 固定时，用次数、组数、离心时间、停顿和单侧动作制造进步，而不是只加重量。"
    },
    {
      num: "02",
      title: "保留余力",
      text: "大多数组结束时应还能再做 2 次。力竭会拖慢恢复，也会让动作变形。"
    },
    {
      num: "03",
      title: "步数与睡眠",
      text: "每天 7,000–8,000 步，睡眠 7–8 小时。这两件事对减脂的贡献不亚于多练一组。"
    },
    {
      num: "04",
      title: "疼痛红线",
      text: "关节刺痛、麻木或持续疼痛时立即停止该动作，换成无痛替代；必要时就医。"
    }
  ];

  const EQUIPMENT = [
    {
      icon: "dumbbell",
      weight: "2×8",
      title: "哑铃 · 单手 8kg",
      text: "推、拉、蹲、髋铰链都够用，但 4–6 周后会偏轻。用 tempo、单侧和背包加重。"
    },
    {
      icon: "grip",
      weight: "30",
      title: "握力棒 · 30kg",
      text: "每周 2 次，放在拉日最后。先求完整闭合；闭不上就做静力保持或慢速负功。"
    },
    {
      icon: "mat",
      weight: "1",
      title: "瑜伽垫 · 一张",
      text: "地板卧推、核心、拉伸和恢复日都靠它。靠墙或沙发还能完成臀推和分腿蹲。"
    }
  ];

  const NUTRITION = {
    meals: [
      {
        time: "07:30",
        title: "早餐",
        kcal: "500–550 kcal",
        items: ["2 块鸡小胸", "50g 燕麦 + 200ml 牛奶", "1 个水果", "黑咖啡"]
      },
      {
        time: "12:30",
        title: "午餐",
        kcal: "650–700 kcal",
        items: ["米饭 150–200g（熟重）", "蛋白质 150g", "蔬菜 2 拳头", "烹调油 ≤10g"]
      },
      {
        time: "16:30",
        title: "加餐",
        kcal: "150–200 kcal",
        items: ["无糖希腊酸奶 150g", "蓝莓/草莓 100g", "或乳清蛋白 1 勺"]
      },
      {
        time: "19:00",
        title: "晚餐",
        kcal: "600–650 kcal",
        items: ["米饭 100–150g 或薯类", "蛋白质 150g", "蔬菜 2 拳头", "少油少糖"]
      }
    ],
    groceries: [
      {
        title: "蛋白质",
        items: ["鸡小胸", "鸡蛋", "瘦牛肉", "鱼虾", "无糖酸奶", "牛奶", "豆腐"]
      },
      {
        title: "碳水",
        items: ["大米", "燕麦", "全麦面包", "红薯", "玉米", "香蕉"]
      },
      {
        title: "蔬果与调味",
        items: ["西兰花", "菠菜", "番茄", "彩椒", "蘑菇", "苹果", "黑胡椒", "生抽"]
      }
    ]
  };

  return {
    PLAN: PLAN,
    DAY_ORDER: DAY_ORDER,
    MUSCLE_LABELS: MUSCLE_LABELS,
    WEEK_BLOCKS: WEEK_BLOCKS,
    PRINCIPLES: PRINCIPLES,
    EQUIPMENT: EQUIPMENT,
    NUTRITION: NUTRITION
  };
})();
