/* AI 发现：处理"抓 AI"的判定、次数限制、抓中记录 */
const AIFind = {
  KEY: "zt_aifind",   // 用户抓 AI 记录
  record: {},          // { topicId: { date: "2026-12-06", used: 2, caught: [commentId], wrong: [commentId] } }

  load() {
    const saved = localStorage.getItem(this.KEY);
    this.record = saved ? JSON.parse(saved) : {};
  },

  // 获取今天的日期字符串
  today() {
    return new Date().toISOString().slice(0, 10);
  },

  // 获取某话题今天的记录
  getToday(topicId) {
    const t = this.record[topicId];
    if (t && t.date === this.today()) return t;
    return null;
  },

  // 今天还能抓几次
  remaining(topicId) {
    const t = this.getToday(topicId);
    if (!t) return CONFIG.AI_FIND_DAILY_LIMIT;
    return Math.max(0, CONFIG.AI_FIND_DAILY_LIMIT - t.used);
  },

  // 对某条评论发起"AI 发现"
  // 返回 { ok, caught, message }
  find(topicId, comment) {
    const t = this.getToday(topicId);
    const used = t ? t.used : 0;
    if (used >= CONFIG.AI_FIND_DAILY_LIMIT) {
      return { ok: false, caught: false, message: "今天的 AI 发现次数用完了，明天再来" };
    }

    // 初始化今天的记录
    let rec = this.getToday(topicId);
    if (!rec) {
      rec = { date: this.today(), used: 0, caught: [], wrong: [] };
      this.record[topicId] = rec;
    }
    rec.used += 1;

    // 判定：这条评论是不是预置 AI
    const caught = comment.ai === true;
    if (caught) {
      rec.caught.push(comment.id);
    } else {
      rec.wrong.push(comment.id);
    }
    this.save();

    if (caught) {
      return { ok: true, caught: true, message: "抓到了！这确实是 AI 发的评论" };
    } else {
      return { ok: true, caught: false, message: "抓错了，这条是真人发的" };
    }
  },

  // 统计用户累计战绩（跨所有话题）
  stats() {
    let caught = 0, wrong = 0;
    Object.values(this.record).forEach(rec => {
      caught += (rec.caught || []).length;
      wrong += (rec.wrong || []).length;
    });
    return { caught, wrong };
  },

  save() {
    localStorage.setItem(this.KEY, JSON.stringify(this.record));
  }
};
