/**
 * 工具函数库 - 纯函数，不依赖 DOM
 * 用于 admin.html 等页面的通用工具函数
 */

/**
 * HTML 转义函数 - 防止 XSS 攻击
 * @param {string} str - 需要转义的字符串
 * @returns {string} - 转义后的字符串
 */
function escapeHtml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * 格式化金额 - 保留两位小数
 * @param {number} amount - 金额
 * @returns {string} - 格式化后的金额字符串
 */
function formatMoney(amount) {
  return Number(amount).toFixed(2);
}

/**
 * 格式化日期 - 相对时间显示
 * @param {string} dateStr - 日期字符串
 * @returns {string} - 格式化后的日期字符串
 */
function formatDate(dateStr) {
  if (!dateStr) return '-';
  const date = new Date(dateStr);
  const now = new Date();
  const diff = now - date;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  
  if (days === 0) return '今天';
  if (days === 1) return '昨天';
  if (days < 7) return `${days}天前`;
  if (days < 30) return `${Math.floor(days / 7)}周前`;
  return `${Math.floor(days / 30)}月前`;
}

/**
 * 生成头像 HTML
 * @param {string} avatarUrl - 头像 URL
 * @param {string} name - 用户名称
 * @param {string} phone - 手机号
 * @returns {string} - 头像 HTML 字符串
 */
function getAvatarHtml(avatarUrl, name, phone) {
  if (avatarUrl) {
    // 有微信头像
    return `<img src="${escapeHtml(avatarUrl)}" alt="头像" class="user-avatar" onerror="this.style.display='none'; this.nextElementSibling.style.display='flex';">
            <div class="user-avatar-placeholder" style="display:none;">${getAvatarText(name, phone)}</div>`;
  } else {
    // 无头像，显示首字母或默认图标
    return `<div class="user-avatar-placeholder">${getAvatarText(name, phone)}</div>`;
  }
}

/**
 * 获取头像文字（姓名首字母或手机号后4位）
 * @param {string} name - 用户名称
 * @param {string} phone - 手机号
 * @returns {string} - 头像文字
 */
function getAvatarText(name, phone) {
  if (name && name.length > 0) {
    return escapeHtml(name.charAt(0).toUpperCase());
  }
  return phone ? escapeHtml(phone.slice(-4)) : '?';
}







