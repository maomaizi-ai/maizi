/* 排行榜：AI 猎人榜 + AI 通缉榜，含举报记录和 4 小时刷新 */
const RankStore = {
  REPORT_KEY: "zt_reports",      // 举报记录：{ commentId: count }
  WANTED_KEY: "zt_wanted_meta",  // 通缉榜刷新元数据：{ lastRefresh, items }
  reports: {},

  load() {
    const saved = localStorage.getItem(this.REPORT_KEY);
    this.reports = saved ? JSON.parse(saved) : {};
  },

  // 举报一条评论，返回最新被举报次数
  report(commentId) {
    this.reports[commentId] = (this.reports[commentId] || 0) + 1;
    this.save();
    return this.reports[commentId];
  },

  // 获取某评论的被举报次数
  reportCount(commentId) {
    return this.reports[commentId] || 0;
  },

  save() {
    localStorage.setItem(this.REPORT_KEY, JSON.stringify(this.reports));
  },

  // ---- AI 通缉榜 ----

  // 是否需要刷新（超过 4 小时）
  needRefresh() {
    const saved = localStorage.getItem(this.WANTED_KEY);
    if (!saved) return true;
    const meta = JSON.parse(saved);
    return Date.now() - meta.lastRefresh >= CONFIG.WANTED_REFRESH_INTERVAL;
  },

  // 计算通缉榜（被举报次数最高的评论）
  buildWanted(comments) {
    const list = comments
      .filter(c => this.reportCount(c.id) > 0)
      .sort((a, b) => this.reportCount(b.id) - this.reportCount(a.id))
      .slice(0, CONFIG.WANTED_TOP_N)
      .map(c => ({
        id: c.id,
        text: c.text,
        author: c.author,
        topicId: c.topicId,
        reports: this.reportCount(c.id),
        ai: c.ai === true
      }));
    return list;
  },

  // 获取通缉榜（带刷新判断）
  getWanted(comments) {
    const saved = localStorage.getItem(this.WANTED_KEY);
    let meta;
    if (saved) {
      meta = JSON.parse(saved);
      // 如果没超过 4 小时，直接用缓存的榜单
      if (Date.now() - meta.lastRefresh < CONFIG.WANTED_REFRESH_INTERVAL) {
        return { items: meta.items, lastRefresh: meta.lastRefresh, refreshed: false };
      }
    }
    // 需要刷新
    const items = this.buildWanted(comments);
    meta = { lastRefresh: Date.now(), items };
    localStorage.setItem(this.WANTED_KEY, JSON.stringify(meta));
    return { items, lastRefresh: meta.lastRefresh, refreshed: true };
  },

  // 距下次刷新的剩余毫秒
  timeToNextRefresh() {
    const saved = localStorage.getItem(this.WANTED_KEY);
    if (!saved) return 0;
    const meta = JSON.parse(saved);
    const elapsed = Date.now() - meta.lastRefresh;
    return Math.max(0, CONFIG.WANTED_REFRESH_INTERVAL - elapsed);
  }
};
