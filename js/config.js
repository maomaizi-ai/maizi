/* 全局配置：热度权重、AI发现限制等，以后可调 */
const CONFIG = {
  // 热度公式：热度 = 点击 × CLICK_WEIGHT + 评论数 × COMMENT_WEIGHT
  CLICK_WEIGHT: 1,
  COMMENT_WEIGHT: 3,
  // AI 发现：同一话题每天限制次数
  AI_FIND_DAILY_LIMIT: 3,
  // AI 通缉榜刷新间隔（毫秒），4 小时
  WANTED_REFRESH_INTERVAL: 4 * 60 * 60 * 1000,
  // AI 通缉榜上榜条数
  WANTED_TOP_N: 10,
  // 用户可选的语言风格滤镜（模拟不同 AI 模型的说话风格）
  STYLES: [
    { key: "doubao", label: "豆包", color: "#4a90d9", desc: "一针见血，毫不废话" },
    { key: "gpt", label: "GPT", color: "#10a37f", desc: "严谨克制，喜欢列点" },
    { key: "claude", label: "Claude", color: "#d97757", desc: "温和细腻，爱讲人话" },
    { key: "wenxin", label: "文心一言", color: "#2f6bff", desc: "文绉绉，爱用成语" },
    { key: "tongyi", label: "通义千问", color: "#6c4cf1", desc: "一本正经，条理清晰" }
  ]
};
