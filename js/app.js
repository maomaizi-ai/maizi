/* 主应用逻辑：初始化、视图切换、渲染、事件绑定 */
let currentTopicId = null;   // 当前打开的话题
let currentUser = null;      // 当前用户代号

// 生成随机用户代号
function genUser() {
  const names = ["摆烂选手", "干饭侠", "早八战神", "图书馆幽灵", "熬夜冠军", "抢课狂魔", "社恐星人", "摸鱼大师"];
  const name = names[Math.floor(Math.random() * names.length)];
  const num = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return { name, full: `${name} ${num}` };
}

// 弹窗提示
function toast(msg) {
  const t = document.createElement("div");
  t.className = "toast";
  t.textContent = msg;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 1800);
}

// 初始化
async function init() {
  currentUser = genUser();
  AIFind.load();
  RankStore.load();
  await TopicStore.load();
  await CommentStore.load();
  renderHot();
  bindTabs();
  bindBack();
}

// 绑定顶部标签切换
function bindTabs() {
  document.querySelectorAll(".tab").forEach(tab => {
    tab.addEventListener("click", () => {
      document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
      tab.classList.add("active");
      const view = tab.dataset.view;
      document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
      document.getElementById(`view-${view}`).classList.add("active");
      if (view === "hunter") renderHunter();
      if (view === "wanted") renderWanted();
    });
  });
}

// 绑定返回按钮
function bindBack() {
  document.getElementById("back-btn").addEventListener("click", () => {
    document.getElementById("topic-detail").classList.add("hidden");
    renderHot();
  });
}

// 计算每个话题的评论数
function commentCounts() {
  const map = {};
  CommentStore.comments.forEach(c => {
    map[c.topicId] = (map[c.topicId] || 0) + 1;
  });
  return map;
}

// 渲染热榜
function renderHot() {
  const counts = commentCounts();
  const heatMap = {};
  TopicStore.topics.forEach(t => {
    const clicks = (TopicStore.meta[t.id] || {}).clicks || 0;
    heatMap[t.id] = Heat.calc(clicks, counts[t.id] || 0);
  });
  const sorted = Heat.sort(TopicStore.topics, heatMap);
  const list = document.getElementById("hot-list");
  list.innerHTML = sorted.map((t, i) => {
    const rankClass = i < 3 ? `rank-${i + 1}` : "rank-other";
    const rankLabel = i < 3 ? ["🥇", "🥈", "🥉"][i] : `${i + 1}`;
    return `
      <div class="topic-card" data-id="${t.id}">
        <span class="topic-rank ${rankClass}">${rankLabel}</span>
        <div class="topic-title">${t.title}</div>
        <div class="topic-desc">${t.desc}</div>
        <div class="topic-meta">
          <span class="heat">🔥 热度 ${heatMap[t.id]}</span>
          <span>👀 ${(TopicStore.meta[t.id] || {}).clicks || 0} 点击</span>
          <span>💬 ${counts[t.id] || 0} 评论</span>
        </div>
        <span class="topic-source">${t.source === "AI共创" ? "🤖 AI 共创" : "👤 用户投稿"}</span>
      </div>
    `;
  }).join("");

  // 点击话题卡
  list.querySelectorAll(".topic-card").forEach(card => {
    card.addEventListener("click", () => {
      const id = card.dataset.id;
      TopicStore.addClick(id);
      openTopic(id);
    });
  });
}

// 打开话题详情
function openTopic(topicId) {
  currentTopicId = topicId;
  const t = TopicStore.topics.find(x => x.id === topicId);
  const detail = document.getElementById("topic-detail");
  detail.classList.remove("hidden");

  // 渲染话题头
  const remaining = AIFind.remaining(topicId);
  document.getElementById("topic-header").innerHTML = `
    <div class="title">${t.title}</div>
    <div class="desc">${t.desc}</div>
    <div class="actions">
      <button class="mini-btn find" id="aifind-btn">🔍 AI 发现（剩 ${remaining} 次）</button>
    </div>
  `;

  // 绑定分享按钮
  document.getElementById("share-btn").onclick = () => openShare(t.title);

  renderComments(topicId);
  renderEditor(topicId);
}

// 生成并展示分享图
function openShare(topicTitle) {
  const stats = AIFind.stats();
  const canvas = ShareCard.generate({
    topicTitle,
    stats,
    user: currentUser.full
  });

  // 弹窗展示
  const modal = document.createElement("div");
  modal.className = "share-modal";
  modal.innerHTML = `
    <img src="${canvas.toDataURL("image/png")}" alt="分享图">
    <div class="share-actions">
      <button class="btn-save">保存图片</button>
      <button class="btn-close">关闭</button>
    </div>
  `;
  document.body.appendChild(modal);

  modal.querySelector(".btn-close").onclick = () => modal.remove();
  modal.querySelector(".btn-save").onclick = () => {
    ShareCard.save(canvas);
    toast("图片已保存，快去发朋友圈吧");
  };
}

// 渲染评论列表
function renderComments(topicId) {
  const comments = CommentStore.getComments(topicId);
  const list = document.getElementById("comment-list");
  list.innerHTML = comments.map(c => renderCommentItem(c)).join("");

  // 绑定评论操作按钮
  list.querySelectorAll(".comment").forEach(el => {
    const cid = el.dataset.id;
    const comment = comments.find(c => c.id === cid);

    // 举报
    el.querySelector(".btn-report")?.addEventListener("click", () => {
      const count = RankStore.report(cid);
      toast(`已举报，该评论被举报 ${count} 次`);
      renderComments(topicId);  // 刷新
    });

    // AI 发现
    el.querySelector(".btn-find")?.addEventListener("click", () => {
      const res = AIFind.find(topicId, comment);
      toast(res.message);
      if (res.ok) {
        // 更新按钮剩余次数
        const btn = document.getElementById("aifind-btn");
        const rem = AIFind.remaining(topicId);
        btn.textContent = `🔍 AI 发现（剩 ${rem} 次）`;
        if (rem <= 0) btn.disabled = true;
      }
    });

    // 回复
    el.querySelector(".btn-reply")?.addEventListener("click", () => {
      const replyText = prompt("回复这条评论（限 30 字）：");
      if (replyText && replyText.trim()) {
        addReply(topicId, cid, replyText.trim().slice(0, 30));
      }
    });
  });
}

// 渲染单条评论
function renderCommentItem(c) {
  const style = c.style ? CONFIG.STYLES.find(s => s.key === c.style) : null;
  const styleBadge = style ? `<span class="c-badge" style="background:${style.color}">${style.label}</span>` : "";
  const aiTag = c.ai ? `<span class="c-ai-tag">AI</span>` : "";
  const mineTag = c.mine ? `<span class="c-mine">这是你的</span>` : "";
  const isSeed = c.seed ? "" : "";

  // 回复列表
  const replies = (c.replies || []).map(r => `
    <div class="reply"><span class="r-author">${r.author}</span>：${r.text}</div>
  `).join("");
  const replyHtml = replies ? `<div class="reply-list">${replies}</div>` : "";

  return `
    <div class="comment" data-id="${c.id}">
      <div class="c-head">
        <div>
          <span class="c-author">${c.author}</span>
          ${styleBadge}${aiTag}${mineTag}
        </div>
      </div>
      <div class="c-text">${escapeHtml(c.text)}</div>
      ${replyHtml}
      <div class="c-actions">
        <button class="mini-btn btn-reply">💬 回复</button>
        <button class="mini-btn report btn-report">🚩 举报</button>
        <button class="mini-btn find btn-find">🔍 抓 AI</button>
      </div>
    </div>
  `;
}

// 渲染评论输入区
function renderEditor(topicId) {
  const editor = document.getElementById("comment-editor");
  editor.innerHTML = `
    <div class="style-picker" id="style-picker">
      ${CONFIG.STYLES.map((s, i) => `
        <span class="style-chip ${i === 0 ? "selected" : ""}" data-style="${s.key}" title="${s.desc}">${s.label}</span>
      `).join("")}
    </div>
    <div class="style-tip" id="style-tip">当前风格：${CONFIG.STYLES[0].label} · ${CONFIG.STYLES[0].desc}</div>
    <textarea class="editor-input" id="comment-input" maxlength="60" placeholder="说点什么…（可选一个 AI 模型的口吻）"></textarea>
    <div class="editor-foot">
      <span class="editor-count" id="comment-count">0 / 60</span>
      <button class="submit-btn" id="comment-submit">发评论</button>
    </div>
  `;

  let selectedStyle = CONFIG.STYLES[0].key;
  const input = document.getElementById("comment-input");
  const count = document.getElementById("comment-count");
  const tip = document.getElementById("style-tip");

  // 选择风格
  document.querySelectorAll(".style-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      document.querySelectorAll(".style-chip").forEach(c => c.classList.remove("selected"));
      chip.classList.add("selected");
      selectedStyle = chip.dataset.style;
      const s = CONFIG.STYLES.find(x => x.key === selectedStyle);
      tip.textContent = `当前风格：${s.label} · ${s.desc}`;
    });
  });

  // 字数统计
  input.addEventListener("input", () => {
    count.textContent = `${input.value.length} / 60`;
    count.classList.toggle("over", input.value.length > 60);
  });

  // 提交
  document.getElementById("comment-submit").addEventListener("click", () => {
    const text = input.value.trim();
    if (!text) { toast("评论不能为空"); return; }
    if (hasSensitive(text)) { toast("评论含网址或联系方式，请修改"); return; }

    const comment = {
      id: "u" + Date.now(),
      topicId,
      author: currentUser.full,
      ai: false,
      text: text.slice(0, 60),
      style: selectedStyle,
      seed: false,
      mine: true,
      replies: []
    };
    CommentStore.submitComment(comment);
    toast("评论已发布");
    input.value = "";
    count.textContent = "0 / 60";
    renderComments(topicId);
  });
}

// 添加回复
function addReply(topicId, commentId, text) {
  const comment = CommentStore.comments.find(c => c.id === commentId);
  if (!comment) return;
  if (!comment.replies) comment.replies = [];
  comment.replies.push({ author: currentUser.full, text });
  CommentStore.saveUserComments();
  renderComments(topicId);
}

// 检查敏感内容（网址、手机号、微信号、QQ号）
function hasSensitive(text) {
  if (/https?:\/\//.test(text)) return true;
  if (/1[3-9]\d{9}/.test(text)) return true;
  if (/微信\s*[：:]\s*\w+/.test(text) || /vx\s*[：:]\s*\w+/.test(text)) return true;
  if (/[qQ]{2}\s*[：:]\s*\d{5,}/.test(text)) return true;
  return false;
}

// HTML 转义，防止 XSS
function escapeHtml(s) {
  return s.replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
}

// 渲染 AI 猎人榜
function renderHunter() {
  const stats = AIFind.stats();
  const list = document.getElementById("hunter-list");
  // 本阶段只有当前用户，展示自己的战绩；以后换成真实多人榜
  list.innerHTML = `
    <div class="rank-item">
      <div class="rank-head">
        <span class="rank-name">${currentUser.full}</span>
        <span class="rank-score">${stats.caught} 次</span>
      </div>
      <div class="rank-sub">✅ 抓中 ${stats.caught} 次 · ❌ 误判 ${stats.wrong} 次 · 命中率 ${stats.caught + stats.wrong > 0 ? Math.round(stats.caught / (stats.caught + stats.wrong) * 100) : 0}%</div>
    </div>
    ${stats.caught === 0 ? `<div class="empty-tip">还没有抓中记录，去热榜里试试身手吧</div>` : ""}
  `;
}

// 渲染 AI 通缉榜
function renderWanted() {
  const result = RankStore.getWanted(CommentStore.comments);
  const list = document.getElementById("wanted-list");
  const info = document.getElementById("wanted-refresh-info");

  // 刷新信息
  const nextMs = RankStore.timeToNextRefresh();
  const nextHours = Math.floor(nextMs / 3600000);
  const nextMin = Math.floor((nextMs % 3600000) / 60000);
  const lastTime = new Date(result.lastRefresh).toLocaleTimeString("zh-CN", { hour: "2-digit", minute: "2-digit" });
  info.innerHTML = `⏰ 上次刷新：${lastTime} · 距下次刷新约 ${nextHours} 小时 ${nextMin} 分钟（每 4 小时刷新一次）`;

  if (result.items.length === 0) {
    list.innerHTML = `<div class="empty-tip">暂无被举报的评论</div>`;
    return;
  }

  list.innerHTML = result.items.map((item, i) => {
    const topic = TopicStore.topics.find(t => t.id === item.topicId);
    return `
      <div class="rank-item">
        <div class="rank-head">
          <span class="rank-name">#${i + 1} ${item.ai ? "🤖 " : "👤 "}${item.author}</span>
          <span class="rank-score" style="color:var(--danger)">${item.reports} 次举报</span>
        </div>
        <div class="rank-sub">“${escapeHtml(item.text)}”</div>
        <div class="rank-sub" style="margin-top:4px">来自话题：${topic ? topic.title : "未知"}</div>
      </div>
    `;
  }).join("");
}

// 启动
init();
