/* 热度计算：根据点击量和评论数算出热度分 */
const Heat = {
  // 计算单个话题的热度
  // clicks: 点击量, commentCount: 评论数
  calc(clicks, commentCount) {
    return clicks * CONFIG.CLICK_WEIGHT + commentCount * CONFIG.COMMENT_WEIGHT;
  },

  // 给话题列表排序（热度从高到低，同热度按点击量）
  sort(topics, heatMap) {
    return topics.slice().sort((a, b) => {
      const ha = heatMap[a.id] || 0;
      const hb = heatMap[b.id] || 0;
      if (hb !== ha) return hb - ha;
      const ca = (TopicStore.meta[a.id] || {}).clicks || 0;
      const cb = (TopicStore.meta[b.id] || {}).clicks || 0;
      return cb - ca;
    });
  }
};
