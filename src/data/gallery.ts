// ────────────────────────────────────────────────────────────────────────────
//  Gallery metadata — 每张照片的可选补充信息。
//
//  添加一张照片：把图片丢进 src/assets/gallery/ 就会自动出现（支持按年份建
//  子文件夹归档，如 gallery/2026/，递归扫描；子文件夹名若是纯年份 YYYY，还能
//  给没有日期前缀的照片兜底年份）。文件名如果以日期开头，日期和标题都会自动
//  识别，日期支持三种粒度（按需选择）：
//
//      2026-07-15-lake-fog.jpg   →  日期 "2026-07-15"，标题 "Lake fog"
//      2026-07-lake.jpg          →  日期 "2026-07"（只记得月份）
//      2026-lake.jpg             →  日期 "2026"（只记得年份）
//
//  本文件全部是可选的覆盖项（按文件名匹配、忽略扩展名，不含路径；文件名全库
//  需唯一）。构建会把照片统一转成 ≤50KB 的 .webp（jpg/png 会被改扩展名），
//  条目写 .webp 或原来的扩展名都能对上。没有条目的照片照常显示，文件名带来
//  的日期 + 标题就足够了；想加地点或图片日志式的描述，再加条目。
// ────────────────────────────────────────────────────────────────────────────

export interface GalleryItem {
  file: string; // src/assets/gallery/ 里的文件名（不含路径，跨文件夹需唯一）
  title?: string; // 覆盖文件名识别出的标题
  date?: string; // 覆盖文件名识别出的日期：'YYYY-MM-DD' / 'YYYY-MM' / 'YYYY'
  location?: string; // 显示在日期旁：如 "2026-07-15 · Lisbon"
  description?: string; // 图片日志正文，显示在标题下方
}

export const gallery: GalleryItem[] = [
  // ── 2026 · 01 ──
  { file: '2026-01-04-握住柯云.webp', description: '我一把握住了柯云！' },
  { file: '2026-01-29-白色巨塔.webp', description: '东十217，白色巨塔完结' },

  // ── 2026 · 02 ──
  { file: '2026-02-01-完美的一天.webp', description: '通关' },

  // ── 2026 · 03 ──
  { file: '2026-03-20-挽救计划首映.webp', description: '大伙挽救计划首映' },

  // ── 2026 · 04 ──
  { file: '2026-04-17-ChinatownBlues.webp', description: '雨声和音乐声一起变大' },
  { file: '2026-04-17-雨夜回宿.webp', description: '毕设结束，雨夜回宿舍' },
  { file: '2026-04-20-GTA4通关.webp', description: '和贵坊B栋728B，毛坯阶段通关' },
  { file: '2026-04-26-怪奇物语.webp', description: '比尔太帅' },

  // ── 2026 · 05 ──
  { file: '2026-05-13-雅皮士精神.webp', description: '通关' },
  { file: '2026-05-16-七宗罪.webp', description: '和卢工一起看的' },
  { file: '2026-05-27-给阿嬷的情书.webp', description: '大伙一起看的' },

  // ── 2026 · 06（毕业季）──
  { file: '2026-06-15-老爸在酒店.webp', description: '小雨，老爸在酒店' },
  { file: '2026-06-25-神山.webp', description: '毕业旅行，被大自然震撼' },
  { file: '2026-06-25-亚庇看电影痴迷.webp', description: '在亚庇看完电影《痴迷》' },
  { file: '2026-06-06-major绝局.webp', description: 'major第一阶段最后一场比赛' },
  { file: '2026-06-西线无战事.webp', description: '最后的冲刺' },
  { file: '2026-06-饥饿游戏嘲笑鸟下.webp', description: '毕业旅行在马来西亚看的' },
  { file: '2026-06-壮志凌云.webp', description: '和妈妈在家里，出发去澳门之前看的' },
  { file: '2026-06-仙本那海边.webp', description: '郭芮拍下' },
  { file: '2026-06-长安的荔枝.webp', description: '在家和老爸看的' },
  { file: '2026-06-急速猪杀.webp', description: '和大伙在采荷建筑楼观看' },
  { file: '2026-06-痴迷.webp', description: '电影《痴迷》' },
  { file: '2026-06-越狱.webp', description: 'n刷越狱第一部' },

  // ── 2026 · 07 ──
  { file: '2026-07-23-红巾疤脸.webp', description: '二刷银翼杀手2049' },
  { file: '2026-07-26-蜘蛛侠票根.webp', description: '蜘蛛侠：崭新之日，不赖' },
  { file: '2026-07-26-囚室怒吼.webp', description: '蜘蛛侠:崭新之日，与票根同晚' },
  { file: '2026-07-乒乓室.webp', description: '某个周二，怪形' },
  { file: '2026-07-工厂夜男人.webp', description: '某个工作日，n刷深海狂鲨' },

  // ── 2026 · 08 ──
  { file: '2026-08-06-超能失控.webp', description: '陈铭杰推荐' },
  { file: '2026-08-18-迪迦头盔.webp', description: '我开始看迪迦' },
  { file: '2026-08-28-手与蜗牛.webp', description: 'n刷极速蜗牛' },

  // ── 2026 · 09 ──
  { file: '2026-09-01-声名狼藉下载.webp', description: '我终于买来了我云了三遍的声名狼藉次子' },
  { file: '2026-09-10-答题卡画鸽.webp', description: '抓娃娃' },
  { file: '2026-09-15-少数派报告.webp', description: '媛媛推荐的，她们选修课放的' },
  { file: '2026-09-15-魔方.webp', description: '购入智能魔方' },
  { file: '2026-09-20-罗密欧点.webp', description: '和卢工看的，郭芮推荐' },
  { file: '2026-09-红领巾女孩.webp', description: '生化危机3，终于知道这个切片的出处了，还以为会很壮观' },

  // ── 2026 · 10 ──
  { file: '2026-10-06-九宫格拼贴.webp', description: '国庆下午，红山6979，天气晴，看生化危机：爆发夜，认识了张之雨横' },
  { file: '2026-10-09-控方证人.webp', description: '周五晚，哭了，简单有力啊' },
  { file: '2026-10-15-凯奇三角手势.webp', description: '神秘代码，压迫感' },
  { file: '2026-10-17-方块神殿.webp', description: '全成就巴别塔圣歌，带劲' },
  { file: '2026-10-17-布莱克书店.webp', description: '廖姐推荐' },

  // ── 2026 · 11 ──
  { file: '2026-11-01-血玻璃老人.webp', description: '大伙一起看，非常嫌疑犯，查重无双了' },
  { file: '2026-11-05-购物车狂飙.webp', description: 'Steam主页刷到了这个游戏，mixtape，直接买，直接玩' },
  { file: '2026-11-05-街头夜笑.webp', description: '小红书网友推荐，也是直接看《寻找艾米丽》，结果成为了我的年度电影' },
  { file: '2026-11-08-古惑仔.webp', description: '大伙一起看' },
  { file: '2026-11-15-RIVALS香港.webp', description: '第一次线下看CS比赛，香港Blast' },
  { file: '2026-11-18-桌面GTA6.webp', description: '坐等GTA6！！！' },
  { file: '2026-11-24-混到合照.webp', description: '混到和思杰的合照了' },
  { file: '2026-11-28-魔法满屋.webp', description: '大伙一起看' },

  // ── 2026 · 12 ──
  { file: '2026-12-06-燃烧.webp', description: '大伙一起看电影' },
  { file: '2026-12-22-餐厅看手机.webp', description: '冬至晚饭，和卢工' },
  { file: '2026-12-22-烤串与手势.webp', description: '冬至晚饭，和卢工' },
];
