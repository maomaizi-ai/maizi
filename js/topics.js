/* 话题数据：加载话题库，负责点击量的读写 */
const TopicStore = {
  // 本地存储的键
  KEY: "zt_topics_meta",
  topics: [],   // 话题列表
  meta: {},     // 每个话题的点击量等元数据

  // 加载话题库和本地元数据
  async load() {
    const res = await fetch("data/topics.json");
    this.topics = await res.json();
    // 从本地存储读元数据（点击量等）
    const saved = localStorage.getItem(this.KEY);
    this.meta = saved ? JSON.parse(saved) : {};
    // 给没有元数据的话题补默认值
    this.topics.forEach(t => {
      if (!this.meta[t.id]) {
        this.meta[t.id] = { clicks: 0 };
      }
    });
    return this.topics;
  },

  // 记录一次点击，热度 +1
  addClick(topicId) {
    if (!this.meta[topicId]) this.meta[topicId] = { clicks: 0 };
    this.meta[topicId].clicks += 1;
    this.save();
  },

  // 保存元数据到本地存储
  save() {
    localStorage.setItem(this.KEY, JSON.stringify(this.meta));
  }
};
