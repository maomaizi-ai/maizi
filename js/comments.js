/* 评论数据：集中封装评论的读写，以后替换成真实数据库只改这里 */
const CommentStore = {
  KEY: "zt_comments",
  comments: [],   // 所有评论（预置 + 用户新增）
  loaded: false,

  // 加载预置评论 + 本地用户评论
  async load() {
    if (this.loaded) return this.comments;
    // 读预置评论
    const res = await fetch("data/seed-comments.json");
    const seed = await res.json();
    // 读本地用户评论
    const saved = localStorage.getItem(this.KEY);
    const userComments = saved ? JSON.parse(saved) : [];
    // 合并：预置在前，用户在后
    this.comments = seed.concat(userComments);
    this.loaded = true;
    return this.comments;
  },

  // 获取某个话题下的所有评论（按时间排序，预置在前）
  getComments(topicId) {
    return this.comments.filter(c => c.topicId === topicId);
  },

  // 提交一条新评论
  submitComment(comment) {
    this.comments.push(comment);
    // 只把用户新增的评论存到本地（预置评论不重复存）
    this.saveUserComments();
    return comment;
  },

  // 把用户新增的评论保存到本地存储
  saveUserComments() {
    const userComments = this.comments.filter(c => !c.seed);
    localStorage.setItem(this.KEY, JSON.stringify(userComments));
  }
};
