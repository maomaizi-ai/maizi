/* 二维码封装：使用本地 qrcode-lib.js（qrcode-generator，MIT 许可），生成可真实扫码的二维码 */
const QRCode = {
  // 生成二维码矩阵，返回 { size, isDark(r,c) } 结构
  generate(text) {
    // qrcode-generator 库暴露全局 qrcode(typeNumber, errorCorrectionLevel)
    // 浏览器 <script> 引入后为全局变量，这里做兜底
    const qrFn = (typeof qrcode !== "undefined") ? qrcode : (window.qrcode);
    if (!qrFn) throw new Error("二维码库未加载");
    const qr = qrFn(0, "M");  // 0 = 自动选择最小版本，M 级纠错
    qr.addData(text);
    qr.make();
    const count = qr.getModuleCount();
    return {
      size: count,
      isDark: (r, c) => qr.isDark(r, c)
    };
  }
};
