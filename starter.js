/* LEAN 45 starter program and offline movement diagrams. */
window.LEAN_STARTER = (function () {
  "use strict";

  const nhsStrength = "https://www.nhs.uk/live-well/exercise/strength-exercises/";
  const nhsFlex = "https://www.nhs.uk/live-well/exercise/flexibility-exercises/";
  const ace = "https://www.acefitness.org/resources/everyone/exercise-library/";
  const guides = {
    squat: {
      name: "高脚杯深蹲", en: "Goblet squat", group: "下肢", gear: "单只哑铃 / 徒手", muscles: ["quads", "glutes"], tone: "lime",
      steps: ["双脚略宽于髋，脚尖自然朝外。双手把一只哑铃抱在胸前；第一次先徒手。", "屈髋屈膝，像往后坐。保持全脚掌着地，膝盖顺着脚尖方向，只蹲到能控制的位置。", "脚掌踩稳，慢慢站起，站直即可。"],
      cue: "全脚掌踩稳，膝盖顺着脚尖方向。", mistake: "脚跟离地、膝内扣、追求深度而失去控制。", alt: "徒手坐向靠墙的稳固椅子，再站起。",
      positions: ["站稳 · 抱于胸前", "屈髋屈膝 · 受控下蹲"], source: ["NHS · 徒手半蹲入门", nhsStrength],
      poses: [[62,25,"M61 34L59 69 59 87 M59 87L58 111 59 135 72 135 M59 87L49 112 47 135 58 135 M61 43L74 60 82 47 M59 45L69 64 81 47","M80 40v14m-4-13v12m8-12v12"],[73,50,"M70 59L55 90 37 107 M37 107L79 108 65 135 79 135 M37 107L70 113 52 135 63 135 M68 64L79 83 94 69 M67 66L76 87 91 70","M93 62v15m-4-13v12m8-12v12"]]
    },
    press: {
      name: "哑铃地板卧推", en: "Dumbbell floor press", group: "上肢", gear: "哑铃 + 瑜伽垫", muscles: ["chest", "triceps"], tone: "mint",
      steps: ["坐在垫上，把哑铃靠近身体，再慢慢躺下。屈膝踩地，手腕保持在手肘上方，肘与躯干约 30–60°。", "呼气向上推，哑铃停在肩上方，不互相碰撞。", "慢慢下放，直到上臂轻触地面；结束时让哑铃靠近身体再坐起。"],
      cue: "手腕叠在肘上，上臂轻触地面。", mistake: "肘完全打开成一字、砸地或强行用过重的哑铃。", alt: "8 kg 不稳时改做墙壁俯卧撑。",
      positions: ["手肘贴近地面", "沿肩上方推起"], video: ["B站 · 平板卧推参考（不是地板版）", "https://www.bilibili.com/video/BV1ZdXwBTEry/"],
      poses: [[26,124,"M37 130L76 130 94 107 112 133 122 133 M46 129L65 131 65 104 M47 127L52 125 52 106","M56 103h18m-16-4v8m14-8v8"],[26,124,"M37 130L76 130 94 107 112 133 122 133 M45 129L46 101 47 73 M50 128L55 101 55 75","M38 73h25m-22-4v8m19-8v8"]]
    },
    row: {
      name: "单臂哑铃划船", en: "One-arm dumbbell row", group: "上肢", gear: "单只哑铃", muscles: ["lats", "midBack"], tone: "sand",
      steps: ["前后站立，屈髋前倾。空手撑在前侧大腿上，持铃手自然伸向地面。", "不转身，把持铃侧肘往髋的方向拉，哑铃靠近下肋。", "停一瞬，再伸直手臂慢放；做完一侧再换边。"],
      cue: "身体不转，肘朝后方的髋部拉。", mistake: "耸肩、猛甩哑铃，或转动上半身借力。", alt: "先空手练肘的方向，再用轻水瓶。",
      positions: ["髋向后 · 手臂下垂", "肘向髋拉 · 躯干不转"], video: ["B站 · 单臂划船参考", "https://www.bilibili.com/video/BV1RS42197BT/"],
      poses: [[93,51,"M86 59L49 85 M49 85L79 108 77 135 90 135 M49 85L43 110 33 135 44 135 M82 62L87 89 80 106 M79 65L77 88 77 111","M68 114h18m-16-4v8m14-8v8"],[93,51,"M86 59L49 85 M49 85L79 108 77 135 90 135 M49 85L43 110 33 135 44 135 M82 62L87 89 80 106 M79 65L54 59 63 77","M53 78h18m-16-4v8m14-8v8"]]
    },
    hinge: {
      name: "哑铃罗马尼亚硬拉", en: "Romanian deadlift", group: "下肢", gear: "哑铃 / 徒手", muscles: ["hamstrings", "glutes"], tone: "sand",
      steps: ["站直、膝微弯，两手持铃在大腿前。先练徒手髋铰链也可以。", "向后送臀，躯干随髋前倾。哑铃贴腿下滑，到大腿后侧有牵拉感就停。", "脚踩稳，髋向前回到站姿；不用把腰往后仰。"],
      cue: "想象用臀部关门，哑铃始终靠近腿。", mistake: "弯腰够地、哑铃离腿太远，或者变成深蹲。", alt: "徒手臀部向后轻碰墙，熟练后再加重量。",
      positions: ["站直 · 膝盖微弯", "髋后移 · 哑铃贴腿"], video: ["B站 · 硬拉讲解（含罗马尼亚硬拉）", "https://www.bilibili.com/video/BV14r4y1J7oL/"],
      poses: [[61,24,"M61 34L58 85 M58 85L61 109 60 135 74 135 M58 85L51 112 51 135 61 135 M61 44L69 68 72 91 M57 44L62 68 66 91","M64 94h17m-15-4v8m13-8v8"],[94,59,"M87 66L42 91 M42 91L57 111 57 135 71 135 M42 91L49 112 49 135 60 135 M81 69L77 92 67 112 M77 72L72 92 62 111","M57 114h18m-16-4v8m14-8v8"]]
    },
    push: {
      name: "墙壁俯卧撑", en: "Wall push-up", group: "上肢", gear: "墙面 · 徒手", muscles: ["chest", "triceps"], tone: "mint",
      steps: ["双手撑墙，略宽于肩，与胸口近似同高。脚往后退小半步，身体成一直线。", "屈肘让胸口靠近墙，肘向斜后方。全程不用低头或顶腰。", "呼气推墙回到起始位。站近一点更轻松，控制好再退远。"],
      cue: "身体成一条线，胸口向墙靠近。", mistake: "腰部塌下去、耸肩、肘横着撑开。", alt: "脚站得离墙更近，先做小幅度。",
      positions: ["手撑墙 · 脚退半步", "收肘屈臂 · 胸口靠近"], source: ["NHS · 墙壁俯卧撑", nhsStrength],
      poses: [[65,45,"M62 55L49 94 30 135 42 135 M49 94L40 118 38 135 48 135 M60 62L79 74 106 74 M58 64L81 80 106 77","M108 35v101"],[88,48,"M85 57L63 96 39 135 51 135 M63 96L50 116 46 135 56 135 M82 64L88 84 106 74 M80 65L86 88 106 79","M108 35v101"]]
    },
    bridge: {
      name: "臀桥", en: "Glute bridge", group: "下肢", gear: "瑜伽垫 · 徒手", muscles: ["glutes"], tone: "lime",
      steps: ["仰卧屈膝、脚掌踩稳，脚跟放在膝盖附近，双臂自然放身侧。", "脚掌踩地，收紧臀部抬髋，肩到膝接近一条斜线，不靠腰向上顶。", "停一秒，再慢慢放回。腰不舒服就降低幅度或停止。"],
      cue: "臀发力抬髋，不用腰顶高。", mistake: "抬髋时腰部过度反弓，或膝盖往里夹。", alt: "缩小抬髋幅度，全程徒手。",
      positions: ["双脚踩实 · 屈膝准备", "收臀抬髋 · 肋骨不外翻"], video: ["B站 · 臀桥细节参考", "https://www.bilibili.com/video/BV1ghUJYNEiq/"],
      poses: [[25,124,"M36 129L71 131 94 106 111 135 124 135 M42 132L69 135 M72 130L91 111 105 135 116 135",""],[25,124,"M36 129L67 110 94 95 111 135 124 135 M41 129L65 135 M66 109L90 100 105 135 118 135",""]]
    },
    deadbug: {
      name: "死虫式", en: "Dead bug", group: "核心", gear: "瑜伽垫 · 徒手", muscles: ["abs"], tone: "lavender",
      steps: ["仰卧，双手指向天花板，抬起双腿使髋膝约 90°。保持平稳呼吸。", "慢慢伸出一侧手臂和对侧腿；只伸到下背仍能稳定的位置。", "回到起始并换边。每侧轮流做，不抢速度。"],
      cue: "只伸到腰背仍稳定的位置。", mistake: "伸太远导致下背拱起，或者憋气猛做。", alt: "手不动，只做交替脚跟轻点地。",
      positions: ["四肢抬起 · 稳住肋骨", "对侧手腿缓慢伸出"], video: ["B站 · 死虫式参考", "https://www.bilibili.com/video/av384965543/"],
      poses: [[29,125,"M40 131L75 132 M48 131L48 99 49 77 M51 131L55 99 55 79 M75 132L75 101 105 101 105 93 M73 131L71 104 100 105 100 98",""],[35,125,"M46 131L77 132 M51 131L49 99 49 77 M49 131L31 119 12 116 M77 132L76 101 106 101 106 93 M77 132L105 124 130 118 128 111",""]]
    },
    split: {
      name: "扶墙分腿蹲", en: "Supported split squat", group: "下肢", gear: "墙面 · 徒手", muscles: ["quads", "glutes"], tone: "lime",
      steps: ["扶墙，双脚前后站开、左右留一点宽度，后脚跟抬起。", "双膝弯曲，身体向下落一点，前脚踩稳，膝盖对准脚尖方向。", "前脚发力站回，重心保持稳定。完成一侧后换边。"],
      cue: "身体向下走，前脚全脚掌着地。", mistake: "两脚站成一条直线导致失衡，或向前猛扑。", alt: "只下蹲一小段，仍不稳就换椅子起坐。",
      positions: ["前后站稳 · 指尖扶墙", "双膝弯曲 · 小幅下降"],
      poses: [[66,28,"M66 38L59 80 M59 80L82 105 92 135 105 135 M59 80L36 107 24 128 32 135 M65 47L83 57 109 55 M63 49L52 67 57 81","M110 34v102"],[66,48,"M66 58L61 101 M61 101L87 105 92 135 105 135 M61 101L49 126 24 128 32 135 M65 67L84 71 109 63 M63 69L53 87 60 102","M110 34v102"]]
    },
    march: {
      name: "室内快走 / 原地踏步", en: "Indoor march", group: "有氧恢复", gear: "徒手", muscles: ["quads", "calves"], tone: "mint",
      steps: ["清理脚下空间，站直并轻松摆臂。先慢慢原地走两三分钟。", "一次抬一只脚，自然交替、轻落地。不需要抬得很高，也不用跳。", "按能说完整句子的节奏走。可以分成几个短段，最后慢下来。"],
      cue: "轻落地，不跳，保持能聊天的速度。", mistake: "猛抬膝、跺脚，或快到无法说话。", alt: "有空地就来回慢走；累了就缩短时长。",
      positions: ["站直 · 双臂自然摆动", "交替抬脚 · 轻轻落地"],
      poses: [[64,28,"M64 38L62 85 M62 85L58 110 57 135 70 135 M62 85L68 112 71 135 83 135 M63 47L73 65 68 80 M60 47L51 64 55 79",""],[64,28,"M64 38L62 85 M62 85L57 110 57 135 70 135 M62 85L83 96 79 116 91 116 M63 47L51 63 48 79 M61 47L72 59 88 55",""]]
    },
    cat: {
      name: "猫牛式", en: "Cat–cow", group: "有氧恢复", gear: "瑜伽垫", muscles: [], tone: "lavender",
      steps: ["手掌在肩下、膝盖在髋下，四点着地。", "吸气小幅抬胸，让腹部自然下沉；不用用力仰头。", "呼气时轻轻拱背，头放松向下；来回只做到舒适范围。"],
      cue: "跟着呼吸慢慢动，动作幅度舒适即可。", mistake: "甩头、猛压腰，或屏住呼吸。", alt: "手腕承重不舒服时，坐姿做轻微屈伸。",
      positions: ["吸气 · 轻轻抬胸", "呼气 · 放松拱背"],
      poses: [[103,79,"M95 87Q65 106 37 86 M38 87L38 130 20 135 M87 91L91 112 93 135 104 135 M84 92L83 114 84 135 93 135",""],[101,105,"M93 99Q65 64 37 88 M38 88L38 130 20 135 M86 94L91 114 93 135 104 135 M82 91L83 113 84 135 93 135",""]]
    },
    calf: {
      name: "扶墙提踵", en: "Standing calf raise", group: "下肢", gear: "墙面 · 徒手", muscles: ["calves"], tone: "sand",
      steps: ["站直、双脚与髋同宽，手指轻扶墙。", "前脚掌踩地，慢慢抬起脚跟，不往脚的外侧滚。", "停半拍，再慢慢落回脚跟。"],
      cue: "慢起慢落，双脚均匀用力。", mistake: "弹起来、脚踝往外撇，或用手把自己撑起来。", alt: "缩短高度，或坐姿提踵。",
      positions: ["脚掌踩实 · 扶墙", "缓慢提踵 · 脚跟离地"], source: ["NHS · 提踵动作", nhsStrength],
      poses: [[63,28,"M63 38L61 84 M61 84L60 110 59 135 75 135 M61 84L54 111 54 135 66 135 M62 48L79 59 106 55 M60 50L81 64 106 59","M108 28v108"],[63,19,"M63 29L61 75 M61 75L60 102 59 126 75 135 M61 75L54 103 54 126 67 135 M62 39L79 55 106 52 M60 41L81 59 106 56","M108 28v108"]]
    },
    grip: {
      name: "握力棒", en: "Hand gripper", group: "上肢", gear: "30 kg 握力棒 · 可选", muscles: ["forearms"], tone: "lavender",
      steps: ["坐下或站稳，一只手握住两个手柄，握力棒弹簧朝上，手腕不弯折。", "缓慢握紧到能控制的位置，不必强迫两柄碰到一起。", "缓慢放松手指，不让握力棒突然弹开；再换另一手。"],
      cue: "手腕中立，慢握慢放；不是必做。", mistake: "爆发猛握、强行闭合，手肘或手腕疼还继续。", alt: "30 kg 太重就跳过，或轻捏卷起的毛巾。",
      positions: ["手柄张开 · 手腕中立", "慢慢收紧 · 不强求碰拢"],
      poses: [[52,29,"M52 39L53 89 M53 89L50 113 50 135 65 135 M53 89L61 113 64 135 77 135 M53 49L59 77 94 77 M49 51L40 72 50 87","M84 75l10 -24q5 -8 9 0l9 24 M91 59l-7 18m20-18 8 18"],[52,29,"M52 39L53 89 M53 89L50 113 50 135 65 135 M53 89L61 113 64 135 77 135 M53 49L59 77 96 77 M49 51L40 72 50 87","M91 75l4-24q5-8 9 0l3 24 M95 60l-4 14m13-14 3 14"]]
    },
    mobility: {
      name: "站姿胸椎旋转", en: "Standing rotation", group: "有氧恢复", gear: "徒手", muscles: [], tone: "sand",
      steps: ["双脚站稳，膝盖微弯，双臂轻轻交叉在胸前。", "保持骨盆大致朝前，缓慢转动上背部，头随胸口自然转。", "回到中间再换边，保持呼吸，别转到疼痛。"],
      cue: "只转到舒适范围，不甩动。", mistake: "用手臂甩动加幅度，或旋转时屏气。", alt: "坐姿练习小幅度转动。", source: ["NHS · 活动度训练参考", nhsFlex],
      positions: ["双脚站稳 · 手臂交叉", "缓慢转向一侧"],
      poses: [[65,29,"M65 39L65 86 M65 86L51 112 48 135 59 135 M65 86L78 113 83 135 94 135 M64 45L45 49 43 69 73 53 M66 45L84 49 87 68 57 53",""],[73,29,"M71 39L65 86 M65 86L51 112 48 135 59 135 M65 86L78 113 83 135 94 135 M71 46L58 47 53 65 77 54 M72 45L91 52 93 68 66 53","M31 58q-5 -16 10 -28m-10 12 10-12-12 4"]]
    }
  };

  const presets = {
    squat: [3, "8–12 次", 90], press: [3, "8–12 次", 90], row: [3, "8–12 次 / 侧", 90],
    hinge: [3, "8–12 次", 90], push: [2, "8–12 次", 60], bridge: [2, "10–15 次", 60],
    deadbug: [2, "6–8 次 / 侧", 45], split: [2, "6–10 次 / 侧", 75], calf: [2, "10–15 次", 60],
    grip: [2, "5–8 次 / 手", 60], march: [1, "15 分钟", 0], cat: [2, "6–8 次", 20], mobility: [2, "6–8 次 / 侧", 20]
  };

  function makeExercise(key, spec, index) {
    const [slug, sets, reps] = typeof spec === "string" ? [spec] : spec;
    const guide = guides[slug];
    const [baseSets, baseReps, rest] = presets[slug];
    return {
      id: "begin-" + key + "-" + (index + 1), num: index + 1, day: key, slug,
      name: guide.name, primary: guide.muscles, secondary: [], target: guide.group,
      sets: sets || baseSets, reps: reps || baseReps, rest, rpe: guide.group === "有氧恢复" ? "轻松" : "6–7",
      tempo: "慢起慢落", cue: guide.cue, alt: guide.alt
    };
  }

  function session(key, short, subtitle, type, times, intro, focus, main, finish) {
    const strength = type === "力量";
    const exercises = main.concat(finish).map((spec, index) => makeExercise(key, spec, index));
    return {
      key, code: key.toUpperCase(), name: short + " · " + subtitle, short, subtitle, type, times, duration: times.reduce((a, b) => a + b),
      desc: intro, focus, rpe: strength ? "6–7" : "轻松", equipment: strength ? "哑铃 / 瑜伽垫 · 太重就先徒手" : "瑜伽垫 / 室内空地",
      note: strength ? "刚开始每个力量动作先做 1–2 组，留 2–4 次余力。还有时间就轻松踏步，不必硬凑组数。" : "能说完整句子就好；很累、睡不好或有不适时可以缩短或休息。",
      exercises, totalSets: exercises.reduce((sum, ex) => sum + ex.sets, 0),
      blocks: [
        { letter: "01", title: strength ? "主训练" : "室内有氧", exercises: exercises.slice(0, main.length) },
        { letter: "02", title: strength ? "辅助与核心" : "活动度与放松", exercises: exercises.slice(main.length) }
      ]
    };
  }

  const plan = {
    mon: session("mon", "轻松恢复", "室内快走与活动度", "恢复", [6, 34, 5], "昨天练过力量，今天用轻松的走路和活动度恢复。", "轻松踏步 / 背部活动度", [["march", 2, "12–15 分钟"]], ["cat", "mobility"]),
    tue: session("tue", "全身力量 A", "蹲、推、拉", "力量", [7, 38, 5], "全身力量练习，先从稳定的基础动作开始。", "臀腿 / 胸背 / 平衡", ["squat", "press", "row"], ["split", ["march", 1, "8–12 分钟"]]),
    wed: session("wed", "低冲击有氧", "室内快走与舒展", "有氧", [6, 34, 5], "不用出门，也不用跳。快走和原地踏步可以交替。", "室内耐力 / 温和活动", [["march", 3, "8–10 分钟"]], ["cat", "mobility"]),
    thu: session("thu", "全身力量 B", "髋铰链、推拉与握力", "力量", [7, 38, 5], "练习向后送髋，再做轻松可控的推和拉。", "臀腿后侧 / 胸背 / 握力", ["hinge", "push", "row"], ["bridge", "grip", ["march", 1, "8–12 分钟"]]),
    fri: session("fri", "主动恢复", "走路、肩背与小腿", "恢复", [6, 34, 5], "保持轻松，给下一次力量训练留足余力。", "轻松踏步 / 肩背 / 小腿", [["march", 2, "12–15 分钟"]], ["mobility", "calf"]),
    sat: session("sat", "室内有氧", "分段快走", "有氧", [6, 34, 5], "把快走分成短段，段间可随时放慢。", "室内耐力 / 轻松收尾", [["march", 3, "8–10 分钟"]], ["cat", "mobility"]),
    sun: session("sun", "全身基础", "动作入门与核心", "力量", [7, 33, 5], "用四个基础动作练臀腿、胸背和核心。先空手学动作，再决定要不要用哑铃。", "臀腿 / 胸背 / 核心", [["squat", 2], ["press", 2], ["row", 2]], ["deadbug", ["march", 1, "8–12 分钟"]])
  };

  const extraGuides = window.LEAN_EXTRA_GUIDES || {};
  return { guides: Object.assign(guides, extraGuides), added: Object.keys(extraGuides), plan, ace };
})();
