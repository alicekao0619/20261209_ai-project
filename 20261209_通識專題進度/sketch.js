// ==========================================
// 全域變數與狀態管理
// ==========================================
let gameState = 'MENU'; // 'MENU' | 'CLASSIC' | 'BLAST' | 'CHAOS'
let menuButtons = [];
let backButton = {};
let bgShapes = [];
let lastInputTime = 0; // 防止手機觸控與滑鼠事件重複觸發

// 模式設定資料
const MODES = [
  {
    id: 'CLASSIC',
    title: '下落式模式',
    desc: '經典方塊堆疊、旋轉與消行挑戰',
    accentColor: '#00E5FF', // 霓虹青
    tag: 'CLASSIC'
  },
  {
    id: 'BLAST',
    title: '消除模式',
    desc: '8×8 棋盤拖放方塊，填滿整行或整列消除',
    accentColor: '#00E676', // 翡翠綠
    tag: '8×8 PUZZLE'
  },
  {
    id: 'CHAOS',
    title: '胡鬧模式',
    desc: '下落方塊＋隨時關閉彈出視窗的混亂任務',
    accentColor: '#FF4081', // 螢光粉紅
    tag: 'CHAOS'
  }
];

function setup() {
  createCanvas(windowWidth, windowHeight);
  textFont('Noto Sans TC, PingFang TC, Microsoft JhengHei, sans-serif');
  initBackgroundShapes();
  calculateLayout();
}

function draw() {
  background('#121420');
  drawBackgroundAnimation();

  if (gameState === 'MENU') {
    drawMenuScreen();
  } else {
    drawModePlaceholder(gameState);
  }
}

// ==========================================
// 視窗縮放與自適應版面計算 (手機 / 平板 / 電腦)
// ==========================================
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  calculateLayout();
}

function calculateLayout() {
  const isPortrait = height > width;
  const minDim = min(width, height);

  // 按鈕卡片寬度：手機佔 88% 寬度，平板與電腦最大限制在 460px
  const btnW = min(width * 0.88, 460);

  // 根據螢幕高度動態分配上下區塊
  const headerBottomY = isPortrait ? height * 0.28 : height * 0.30;
  const bottomMargin = max(24, height * 0.06);
  const availableHeight = height - headerBottomY - bottomMargin;

  // 計算三個按鈕的高度與間距，確保在任何螢幕高度都不會重疊或超出畫面
  const gap = constrain(availableHeight * 0.06, 12, 24);
  const btnH = constrain((availableHeight - gap * 2) / 3, 64, 115);

  // 讓按鈕群組在可用空間內垂直置中
  const totalGroupHeight = btnH * 3 + gap * 2;
  const startY = headerBottomY + (availableHeight - totalGroupHeight) * 0.5;
  const startX = (width - btnW) * 0.5;

  menuButtons = MODES.map((mode, index) => ({
    ...mode,
    x: startX,
    y: startY + index * (btnH + gap),
    w: btnW,
    h: btnH,
    hoverProgress: 0
  }));

  // 預留給各模式畫面的「返回首頁」按鈕
  const backW = constrain(minDim * 0.28, 100, 140);
  const backH = constrain(minDim * 0.08, 38, 48);
  backButton = {
    x: 20,
    y: 20,
    w: backW,
    h: backH
  };
}

// ==========================================
// 首頁畫面繪製
// ==========================================
function drawMenuScreen() {
  const isPortrait = height > width;
  const minDim = min(width, height);

  // 1. 頂部標題區塊
  const titleY = isPortrait ? height * 0.15 : height * 0.16;
  const titleSize = constrain(minDim * 0.11, 36, 68);
  const subTitleSize = constrain(titleSize * 0.26, 12, 18);

  push();
  textAlign(CENTER, CENTER);

  // 標題發光陰影效果
  drawingContext.shadowBlur = 24;
  drawingContext.shadowColor = 'rgba(0, 229, 255, 0.45)';
  fill('#FFFFFF');
  textStyle(BOLD);
  textSize(titleSize);
  text('俄羅斯方塊', width * 0.5, titleY);

  // 副標題裝飾
  drawingContext.shadowBlur = 0;
  fill('#8E9BAE');
  textStyle(NORMAL);
  textSize(subTitleSize);
  text('SELECT GAME MODE', width * 0.5, titleY + titleSize * 0.78);
  pop();

  // 2. 下方三個模式選擇按鈕
  for (let btn of menuButtons) {
    drawModeButton(btn);
  }
}

function drawModeButton(btn) {
  const isHover = isPointInRect(mouseX, mouseY, btn);
  // 平滑懸停動畫
  btn.hoverProgress = lerp(btn.hoverProgress, isHover ? 1 : 0, 0.18);

  push();
  const scaleOffset = btn.hoverProgress * 4;
  const drawX = btn.x - scaleOffset * 0.5;
  const drawY = btn.y - scaleOffset * 0.5;
  const drawW = btn.w + scaleOffset;
  const drawH = btn.h + scaleOffset;

  // 卡片底色與邊框
  drawingContext.shadowBlur = 15 + btn.hoverProgress * 15;
  drawingContext.shadowColor = isHover ? btn.accentColor + '55' : 'rgba(0, 0, 0, 0.4)';

  fill(lerpColor(color('#1E2235'), color('#262B44'), btn.hoverProgress));
  stroke(lerpColor(color('#2E3452'), color(btn.accentColor), 0.35 + btn.hoverProgress * 0.65));
  strokeWeight(2);
  rect(drawX, drawY, drawW, drawH, 16);

  drawingContext.shadowBlur = 0;

  // 左側色條裝飾
  noStroke();
  fill(btn.accentColor);
  rect(drawX + 10, drawY + drawH * 0.2, 6, drawH * 0.6, 4);

  // 文字排版計算
  const paddingLeft = 28;
  const titleFontSize = constrain(drawH * 0.28, 18, 26);
  const descFontSize = constrain(drawH * 0.17, 12, 15);
  const tagFontSize = constrain(drawH * 0.14, 10, 12);

  // 模式名稱
  textAlign(LEFT, CENTER);
  fill('#FFFFFF');
  textStyle(BOLD);
  textSize(titleFontSize);
  text(btn.title, drawX + paddingLeft, drawY + drawH * 0.36);

  // 模式簡介
  fill('#A6B1C2');
  textStyle(NORMAL);
  textSize(descFontSize);
  text(btn.desc, drawX + paddingLeft, drawY + drawH * 0.68);

  // 右上角英文標籤 (空間足夠時顯示)
  if (drawW > 280) {
    textAlign(RIGHT, CENTER);
    fill(btn.accentColor);
    textStyle(BOLD);
    textSize(tagFontSize);
    text(btn.tag, drawX + drawW - 18, drawY + drawH * 0.34);
  }

  // 右下角箭頭提示
  textAlign(RIGHT, CENTER);
  fill(isHover ? '#FFFFFF' : '#6C788E');
  textSize(titleFontSize * 0.85);
  text('→', drawX + drawW - 18 - btn.hoverProgress * 4, drawY + drawH * 0.66);

  pop();
}

// ==========================================
// 各模式預留畫面 (方便後續逐步開發)
// ==========================================
function drawModePlaceholder(modeId) {
  const modeInfo = MODES.find((m) => m.id === modeId);

  // 繪製返回首頁按鈕
  push();
  const isHover = isPointInRect(mouseX, mouseY, backButton);
  fill(isHover ? '#2C324D' : '#1E2235');
  stroke(modeInfo.accentColor);
  strokeWeight(1.5);
  rect(backButton.x, backButton.y, backButton.w, backButton.h, 10);

  noStroke();
  fill('#FFFFFF');
  textAlign(CENTER, CENTER);
  textSize(constrain(backButton.h * 0.36, 13, 16));
  text('← 返回首頁', backButton.x + backButton.w * 0.5, backButton.y + backButton.h * 0.5);
  pop();

  // 中央提示文字
  push();
  textAlign(CENTER, CENTER);
  fill(modeInfo.accentColor);
  textStyle(BOLD);
  textSize(constrain(min(width, height) * 0.07, 26, 44));
  text(modeInfo.title, width * 0.5, height * 0.45);

  fill('#A6B1C2');
  textStyle(NORMAL);
  textSize(constrain(min(width, height) * 0.035, 14, 20));
  text('遊戲內容準備中，隨時可以開始實作！', width * 0.5, height * 0.54);
  pop();
}

// ==========================================
// 背景微動態方塊裝飾
// ==========================================
function initBackgroundShapes() {
  const colors = ['#00E5FF', '#00E676', '#FF4081', '#FFD740', '#7C4DFF'];
  bgShapes = [];
  for (let i = 0; i < 14; i++) {
    bgShapes.push({
      x: random(width),
      y: random(height),
      size: random(24, 56),
      speedY: random(0.3, 1.0),
      angle: random(TWO_PI),
      rotSpeed: random(-0.01, 0.01),
      color: random(colors),
      type: floor(random(4)) // 0: 方塊, 1: L型, 2: T型, 3: Z型
    });
  }
}

function drawBackgroundAnimation() {
  push();
  for (let s of bgShapes) {
    s.y += s.speedY;
    s.angle += s.rotSpeed;

    if (s.y - s.size * 2 > height) {
      s.y = -s.size * 2;
      s.x = random(width);
    }

    push();
    translate(s.x, s.y);
    rotate(s.angle);
    noFill();
    stroke(s.color + '22'); // 極低透明度不干擾前景文字
    strokeWeight(2);

    const u = s.size * 0.45;
    if (s.type === 0) {
      rect(-u, -u, u, u);
      rect(0, -u, u, u);
      rect(-u, 0, u, u);
      rect(0, 0, u, u);
    } else if (s.type === 1) {
      rect(-u, -u, u, u);
      rect(-u, 0, u, u);
      rect(-u, u, u, u);
      rect(0, u, u, u);
    } else if (s.type === 2) {
      rect(-u, 0, u, u);
      rect(0, 0, u, u);
      rect(u, 0, u, u);
      rect(0, -u, u, u);
    } else {
      rect(-u, -u, u, u);
      rect(0, -u, u, u);
      rect(0, 0, u, u);
      rect(u, 0, u, u);
    }
    pop();
  }
  pop();
}

// ==========================================
// 互動事件處理 (支援電腦滑鼠與手機/平板觸控)
// ==========================================
function mousePressed() {
  handlePointerInput(mouseX, mouseY);
}

function touchStarted() {
  if (touches.length > 0) {
    handlePointerInput(touches[0].x, touches[0].y);
  }
  return false; // 防止手機瀏覽器預設下拉重整或雙擊縮放
}

function handlePointerInput(px, py) {
  // 防止部分行動瀏覽器同時觸發 touchStarted 與 mousePressed
  if (millis() - lastInputTime < 200) return;
  lastInputTime = millis();

  if (gameState === 'MENU') {
    for (let btn of menuButtons) {
      if (isPointInRect(px, py, btn)) {
        gameState = btn.id;
        break;
      }
    }
  } else {
    if (isPointInRect(px, py, backButton)) {
      gameState = 'MENU';
    }
  }
}

function isPointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}