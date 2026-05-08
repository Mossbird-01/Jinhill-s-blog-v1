// ====== color-control.js ======

// HSL 转 HEX
function hslToHex(h, s, l) {
  h /= 360;
  s /= 100;
  l /= 100;
  let r, g, b;

  if (s === 0) {
    r = g = b = l;
  } else {
    const hue2rgb = (p, q, t) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1 / 6) return p + (q - p) * 6 * t;
      if (t < 1 / 2) return q;
      if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6;
      return p;
    };

    const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
    const p = 2 * l - q;

    r = hue2rgb(p, q, h + 1 / 3);
    g = hue2rgb(p, q, h);
    b = hue2rgb(p, q, h - 1 / 3);
  }

  const toHex = (x) => {
    const hex = Math.round(x * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

// 颜色变暗函数
function darkenColor(hex, percent) {
  const num = parseInt(hex.replace("#", ""), 16);
  const amt = Math.round(2.55 * percent);
  const R = (num >> 16) - amt;
  const G = (num >> 8 & 0x00FF) - amt;
  const B = (num & 0x0000FF) - amt;

  return "#" + (
    0x1000000 +
    (R < 0 ? 0 : R) * 0x10000 +
    (G < 0 ? 0 : G) * 0x100 +
    (B < 0 ? 0 : B)
  ).toString(16).slice(1);
}

// ====== 应用主题色到各个 UI 元素 ======
function applyThemeColor(color) {
  if (!color) return;

  // 1. Body 背景：淡淡的主体色
  document.body.style.backgroundColor = color + '10'; // 如 #3a7bd510

  // 2. Logo 图标和文字颜色
  const logoIcon = document.querySelector('.logo .fas.fa-home');
  const logoText = document.querySelector('.logo span');
  if (logoIcon) logoIcon.style.color = color;
  if (logoText) logoText.style.color = color;

  // 3. Container 背景（主内容区容器）
  const container = document.querySelector('.container');
  if (container) {
    container.style.backgroundColor = color + '20'; // 半透明背景
    // 或者直接：container.style.backgroundColor = color;
  }

  // 4. 侧边栏 .cebianlan
  const cebianlan = document.querySelector('.cebianlan');
  if (cebianlan) {
    cebianlan.style.color = color; // 文字颜色设成主题色
    // 或者根据需要调整，比如背景用深色，文字用白色
  }
  // 尝试一下，头部大标题
  const topBgTitle = document.querySelector('.top-bg span');
  if (topBgTitle) topBgTitle.style.color = color + '90';
  const topdaohanglan = document.querySelector('.toubu');
  if (topdaohanglan) topdaohanglan.style.color = color;
}

// ====== 重置所有元素到默认颜色 ======
function resetToDefaultColors() {
  // 1. Body 背景：恢复默认（比如白色）
  document.body.style.backgroundColor = ''; // 或者 white / #ffffff

  // 2. Logo 图标和文字：恢复默认深色
  const logoIcon = document.querySelector('.logo .fas.fa-home');
  const logoText = document.querySelector('.logo span');
  if (logoIcon) logoIcon.style.color = '#65bfbaff'; // 黑色
  if (logoText) logoText.style.color = '#abe9ccff'; // 黑色

  // 3. Container：恢复默认背景（比如白色/透明）
  const container = document.querySelector('.container');
  if (container) {
    container.style.backgroundColor = ''; // 恢复默认
  }

  // 4. 侧边栏：恢复默认背景和文字色
  const cebianlan = document.querySelector('.cebianlan');
  if (cebianlan) {
    cebianlan.style.backgroundColor = ''; // 比如白色
    cebianlan.style.color = '#000000'; // 黑色文字
  }
}

// ====== 初始化主题控制面板 ======
function initThemeColor() {
  const slider = document.getElementById('hue-slider');
  const resetBtn = document.getElementById('reset-btn');
  const trigger = document.getElementById('theme-trigger');
  const panel = document.getElementById('theme-panel');

  let currentHue = 200; // 默认色相
  let isUsingCustomTheme = false;

  // 尝试加载保存的主题色
  const savedColor = localStorage.getItem('themeColor');
  const savedHue = localStorage.getItem('themeHue');

  if (savedColor && savedHue) {
    currentHue = parseInt(savedHue);
    const color = savedColor;
    applyThemeColor(color);
    isUsingCustomTheme = true;
  } else {
    // 默认应用一个蓝色主题
    const defaultColor = hslToHex(200, 85, 54);
    applyThemeColor(defaultColor);
    currentHue = 200;
    localStorage.setItem('themeColor', defaultColor);
    localStorage.setItem('themeHue', currentHue.toString());
    isUsingCustomTheme = true;
  }

  if (slider) {
    slider.value = currentHue;
  }

  if (slider) {
    slider.addEventListener('input', () => {
      currentHue = parseInt(slider.value);
      const color = hslToHex(currentHue, 85, 54);
      applyThemeColor(color);
      localStorage.setItem('themeColor', color);
      localStorage.setItem('themeHue', currentHue.toString());
      isUsingCustomTheme = true;
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      // 重置为默认各个元素的颜色，不是统一 HEX
      resetToDefaultColors();
      // 清空保存的主题设置
      localStorage.removeItem('themeColor');
      localStorage.removeItem('themeHue');
      isUsingCustomTheme = false;
      if (slider) slider.value = 200;
    });
  }

  if (trigger) {
    trigger.addEventListener('click', () => {
      if (panel) {
        panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
      }
    });
  }
}

// ====== 页面加载后初始化 ======
document.addEventListener('DOMContentLoaded', initThemeColor);