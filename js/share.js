/* 分享图：Canvas 生成带二维码的分享图片，可保存到相册发朋友圈 */
const ShareCard = {
  // 生成分享图
  // 返回 canvas 元素
  generate({ topicTitle, stats, user }) {
    const W = 600;   // 宽
    const H = 900;   // 高（竖版，适合朋友圈）
    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");

    // 背景
    const grad = ctx.createLinearGradient(0, 0, 0, H);
    grad.addColorStop(0, "#6c4cf1");
    grad.addColorStop(0.5, "#8b5cf6");
    grad.addColorStop(1, "#f5498b");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // 装饰圆点
    ctx.fillStyle = "rgba(255,255,255,0.12)";
    for (let i = 0; i < 24; i++) {
      const x = Math.random() * W;
      const y = Math.random() * H;
      const r = Math.random() * 24 + 4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    // 白色卡片
    ctx.fillStyle = "#ffffff";
    this._roundRect(ctx, 40, 60, W - 80, H - 120, 24);
    ctx.fill();

    // 顶部标题
    ctx.fillStyle = "#6c4cf1";
    ctx.font = "bold 44px -apple-system, 'PingFang SC', 'Microsoft YaHei', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("真假话剧场", W / 2, 150);

    ctx.fillStyle = "#7a7590";
    ctx.font = "22px -apple-system, 'PingFang SC', sans-serif";
    ctx.fillText("评论区狼人杀 · 找出藏在人群里的 AI", W / 2, 190);

    // 分隔线
    ctx.strokeStyle = "#ece8f5";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(80, 220);
    ctx.lineTo(W - 80, 220);
    ctx.stroke();

    // 战绩区
    ctx.fillStyle = "#1f1b2e";
    ctx.font = "bold 28px -apple-system, 'PingFang SC', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("我的抓 AI 战绩", 80, 280);

    // 抓中数（大数字）
    ctx.fillStyle = "#f5498b";
    ctx.font = "bold 110px -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(String(stats.caught), W / 2, 400);
    ctx.fillStyle = "#7a7590";
    ctx.font = "26px -apple-system, 'PingFang SC', sans-serif";
    ctx.fillText("次抓中 AI", W / 2, 440);

    // 战绩详情
    ctx.textAlign = "center";
    ctx.fillStyle = "#1f1b2e";
    ctx.font = "24px -apple-system, 'PingFang SC', sans-serif";
    const hitRate = stats.caught + stats.wrong > 0 ? Math.round(stats.caught / (stats.caught + stats.wrong) * 100) : 0;
    ctx.fillText(`命中率 ${hitRate}% · 误判 ${stats.wrong} 次`, W / 2, 490);

    // 当前话题
    ctx.fillStyle = "#7a7590";
    ctx.font = "20px -apple-system, 'PingFang SC', sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("当前战场：", 80, 545);
    ctx.fillStyle = "#1f1b2e";
    ctx.font = "22px -apple-system, 'PingFang SC', sans-serif";
    this._wrapText(ctx, topicTitle || "热榜风暴", 80, 575, W - 160, 34);

    // 二维码区
    ctx.fillStyle = "#7a7590";
    ctx.font = "22px -apple-system, 'PingFang SC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("扫码进入剧场，来抓我", W / 2, 700);

    // 画二维码
    const url = window.location.href;
    const qr = QRCode.generate(url);
    const qrSize = 200;
    const cell = qrSize / qr.size;
    const qrX = (W - qrSize) / 2;
    const qrY = 720;
    ctx.fillStyle = "#1f1b2e";
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(qrX + c * cell, qrY + r * cell, cell + 0.5, cell + 0.5);
        }
      }
    }

    // 底部代号
    ctx.fillStyle = "#b0abc0";
    ctx.font = "18px -apple-system, 'PingFang SC', sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(`ID: ${user}`, W / 2, H - 60);

    return canvas;
  },

  // 圆角矩形
  _roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  },

  // 自动换行绘制文字
  _wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const chars = text.split("");
    let line = "";
    let cy = y;
    for (const ch of chars) {
      const test = line + ch;
      if (ctx.measureText(test).width > maxWidth && line) {
        ctx.fillText(line, x, cy);
        line = ch;
        cy += lineHeight;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, cy);
  },

  // 保存图片（触发下载）
  save(canvas, filename) {
    const link = document.createElement("a");
    link.download = filename || "真假话剧场-战绩.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
  }
};
