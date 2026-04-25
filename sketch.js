let vinePoints = [];
let seeds = [];
let seaweeds = [];
let fireflies = []; // 新增螢火蟲陣列
let sparkles = [];  // 新增點擊時的煙火光點陣列
let jellyfishes = []; // 新增魔法水母陣列
let cursorTrail = []; // 新增滑鼠發光軌跡陣列
let godRays = [];     // 新增仙境光束 (耶穌光) 陣列
let fgLeaves = [];    // 新增前景模糊葉片陣列
let numWeeks = 5;
let iframe;

// 音效變數
let osc, env;
let bgm; // 新增背景音樂變數

// 各週作品網址指向相對應的本地端資料夾
let weeksData = [
  { title: "第一週: 基礎繪圖", url: "第一週/index.html" },
  { title: "第二週: 動畫與變數", url: "第二週/index.html" },
  { title: "第三週: 條件判斷", url: "第三週/index.html" },
  { title: "第四週: 迴圈藝術", url: "第四週/index.html" },
  { title: "第五週: 陣列與物件", url: "第五週/index.html" }
];

function preload() {
  // 請準備一首音樂檔案（例如 bgm.mp3），並放在與 sketch.js 同一個資料夾下
  // 準備好之後，請把下面這行的註解 (//) 拿掉就能載入音樂了！
  bgm = loadSound('bgm.mp3'); 
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 設定 iframe 展示區塊 (右半部)
  iframe = createElement('iframe');
  iframe.position(width / 2 + 50, 50);
  iframe.size(width / 2 - 100, height - 100);
  iframe.style('border', 'none'); // 移除原本生硬的白色實線邊框
  iframe.style('border-radius', '15px'); // 讓圓角更圓潤一點
  iframe.style('background-color', 'rgba(255, 255, 255, 0.85)'); // 使用 85% 不透明度的白色背景
  iframe.style('box-shadow', '0 8px 32px 0 rgba(31, 38, 135, 0.3)'); // 增強立體感的擴散陰影
  iframe.style('backdrop-filter', 'blur(8px)'); // 加入背景模糊效果 (Glassmorphism)

  // 設定 iframe 一開始為透明且往右偏移，並加上 CSS 轉場效果
  iframe.style('opacity', '0');
  iframe.style('transform', 'translateX(50px)'); // 初始狀態往右平移 50px
  iframe.style('transition', 'all 0.5s cubic-bezier(0.25, 1, 0.5, 1)'); // 讓過渡動畫包含平移，並套用更平滑的緩動曲線
  // 當網頁載入完成時，自動將透明度設為 1 並回到原位 (滑入 + 淡入)
  iframe.elt.onload = () => {
    iframe.style('opacity', '1');
    iframe.style('transform', 'translateX(0)');
  };

  // 初始化音效 (水滴/氣泡聲)
  osc = new p5.Oscillator('sine');
  env = new p5.Envelope();
  env.setADSR(0.01, 0.1, 0, 0); // 設定快速的起音與衰減
  env.setRange(1, 0);
  osc.start();
  osc.amp(env);

  // 均勻生成背景的動態海草，分散在整個畫面
  let numSeaweeds = 12; // 稍微增加數量讓畫面更豐富
  for (let i = 0; i < numSeaweeds; i++) {
    let xPos = map(i, 0, numSeaweeds, 30, width - 30) + random(-20, 20); // 均勻分佈並加上微小隨機偏移
    seaweeds.push(new Seaweed(xPos, random(200, height)));
  }

  // 隨機生成 3 隻魔法水母
  for (let i = 0; i < 3; i++) {
    jellyfishes.push(new Jellyfish());
  }

  // 隨機生成 5 道仙境光束 (God Rays)
  for (let i = 0; i < 5; i++) {
    godRays.push(new GodRay());
  }

  // 隨機生成 12 片前景模糊漂浮葉片
  for (let i = 0; i < 12; i++) {
    fgLeaves.push(new ForegroundLeaf());
  }

  // 隨機生成 60 顆背景螢光粒子 (螢火蟲)
  for (let i = 0; i < 60; i++) {
    fireflies.push(new Firefly());
  }

  // 產生藤蔓路徑點 (從地底生長到水面)
  for (let i = 0; i <= 100; i++) {
    let t = i / 100;
    let x = width / 4 + sin(t * TWO_PI * 1.5) * 80; // 波浪形狀
    let y = height - 50 - t * (height - 150);       // Y軸從下到上
    vinePoints.push({ x, y });
  }

  // 利用 for 迴圈將 6 週的節點 (種子/花朵) 分佈在時間軸上
  for (let i = 0; i < numWeeks; i++) {
    let t = (i + 1) / (numWeeks + 1); // 平均分佈高度
    let ptIdx = floor(t * 100);
    let pt = vinePoints[ptIdx];
    seeds.push(new Seed(pt.x, pt.y, i + 1, weeksData[i].title, weeksData[i].url, ptIdx));
  }
}

function draw() {
  // 繪製漸層背景 (深海/泥土 向上漸層的感覺)
  setGradient(0, 0, width, height, color(10, 30, 60), color(50, 120, 130));

  // 繪製仙境光束 (放在漸層背景之後、所有物件的最底層)
  for (let ray of godRays) {
    ray.display();
  }

  // 繪製標題 (加入漂浮與魔法光暈)
  push();
  let titleY = 60 + sin(frameCount * 0.03) * 5; // 上下微微浮動，增加精靈仙境感
  fill(255);
  noStroke();
  textAlign(CENTER, CENTER);
  textSize(32);
  textStyle(BOLD);
  // 標題魔法發光特效
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = color(120, 200, 255);
  text("🌱 時光記憶圖譜：我的程式種子", width / 4, titleY);
  drawingContext.shadowBlur = 0;
  textSize(16);
  textStyle(NORMAL);
  fill(200, 230, 255, 200); // 帶有透明度的冰藍色
  text("點擊生長節點（花朵）即可在右側查看每週作品", width / 4, titleY + 40);
  pop();

  // 繪製動態海草
  for (let sw of seaweeds) {
    sw.display();
  }

  // 繪製魔法水母
  for (let jf of jellyfishes) {
    jf.update();
    jf.display();
  }

  // 繪製螢光小粒子
  for (let ff of fireflies) {
    ff.update();
    ff.display();
  }

  // 繪製點擊時噴出的紫色光點
  for (let i = sparkles.length - 1; i >= 0; i--) {
    let sp = sparkles[i];
    sp.update();
    sp.display();
    // 如果生命值耗盡，就從陣列中移除
    if (sp.life <= 0) {
      sparkles.splice(i, 1);
    }
  }
  drawingContext.shadowBlur = 0; // 畫完粒子後重置發光以免影響其他元素

  // --- 繪製藤蔓，增加層次感 ---
  noFill();

  // 計算入場動畫進度：讓藤蔓在最初 120 幀內(約2秒)如魔法般往上生長
  let introProgress = min(frameCount, 120) / 120;
  let easeProgress = 1 - Math.pow(1 - introProgress, 3); // ease-out 曲線讓生長更平滑自然
  let currentVineLen = max(1, floor(vinePoints.length * easeProgress));

  // 第二層：較細、較暗的藤蔓，作為背景層次
  stroke(60, 80, 150, 150); // 神秘的深靛藍色，帶透明度
  strokeWeight(4);
  drawingContext.shadowBlur = 10;
  drawingContext.shadowColor = color(60, 80, 150);
  beginShape();
  for (let i = 0; i < currentVineLen; i++) {
    // 使用不同的 noise offset 產生與主藤蔓不同的搖擺路徑
    let dynamicX = vinePoints[i].x + sin(frameCount * 0.04 + i * 0.15 + 50) * 8;
    curveVertex(dynamicX, vinePoints[i].y);
  }
  endShape();

  // 原本的主藤蔓 (第一層)
  stroke(120, 200, 255); // 冰藍色的主藤蔓
  strokeWeight(8);
  // 增加藤蔓發光效果
  drawingContext.shadowBlur = 20;
  drawingContext.shadowColor = color(120, 200, 255);
  beginShape();
  for (let i = 0; i < currentVineLen; i++) {
    // 讓藤蔓具有一點如同呼吸般的搖曳動態
    let dynamicX = vinePoints[i].x + sin(frameCount * 0.05 + i * 0.1) * 5;
    curveVertex(dynamicX, vinePoints[i].y);
  }
  endShape();

  // 在藤蔓上長出小葉子
  for (let i = 20; i < currentVineLen - 20; i += 15) { // 每隔 15 個點長一片葉子
    let pt = vinePoints[i];
    let dynamicX = pt.x + sin(frameCount * 0.05 + i * 0.1) * 5; // 與主藤蔓同步移動

    push();
    translate(dynamicX, pt.y);
    // 根據葉子在藤蔓上的位置決定它的生長方向 (切線角度)
    let angle = atan2(vinePoints[i + 1].y - vinePoints[i - 1].y, (vinePoints[i + 1].x - vinePoints[i - 1].x));
    rotate(angle);
    // 決定葉子長在左邊還是右邊
    if (i % 30 === 0) {
      scale(1, -1); // 翻轉 Y 軸，讓葉子長在另一側
    }
    fill(100, 180, 240, 180); // 配合藤蔓的冷色調葉片
    noStroke();
    ellipse(15, -5, 25, 10); // 用橢圓畫出葉片形狀
    pop();
  }

  drawingContext.shadowBlur = 0; // 畫完所有藤蔓與葉子後重置發光，以免影響其他元素

  // 繪製種子 (花朵節點)
  for (let seed of seeds) {
    // 當藤蔓生長到花朵的高度時，才開始渲染該花朵
    if (seed.ptIdx <= currentVineLen) {
      // 將藤蔓對應高度的動態 X 偏移量傳給節點，讓它們緊貼藤蔓移動
      let dynamicX = seed.baseX + sin(frameCount * 0.05 + seed.ptIdx * 0.1) * 5;
      seed.updatePos(dynamicX);
      seed.display();
    }
  }

  // --- 繪製滑鼠發光魔法軌跡 (仙女粉塵特效) ---
  // 當滑鼠移動時，在上一幀與這一幀之間進行補間，確保滑動太快時不會出現斷層與明顯節點
  if (mouseX !== pmouseX || mouseY !== pmouseY) {
    let d = dist(mouseX, mouseY, pmouseX, pmouseY);
    let steps = max(1, floor(d / 8)); // 根據移動距離決定產生多少補間點，讓軌跡非常綿密
    
    for (let i = 0; i < steps; i++) {
      let lerpX = lerp(pmouseX, mouseX, i / steps);
      let lerpY = lerp(pmouseY, mouseY, i / steps);
      
      // 每個補間點產生幾個稍微擴散的發光小粒子
      for (let j = 0; j < 3; j++) {
        // 隨機決定這批粒子的顏色 (冰藍、粉紫、星光黃交錯)
        let randColor = random();
        let pr = randColor > 0.6 ? 160 : (randColor > 0.3 ? 230 : 255);
        let pg = randColor > 0.6 ? 220 : (randColor > 0.3 ? 180 : 255);
        let pb = randColor > 0.6 ? 255 : (randColor > 0.3 ? 255 : 200);

        cursorTrail.push({
          x: lerpX + random(-5, 5),
          y: lerpY + random(-5, 5),
          vx: random(-0.5, 0.5) + (mouseX - pmouseX) * 0.01, // 加上一點滑鼠移動的慣性
          vy: random(-0.5, 0.5) + (mouseY - pmouseY) * 0.01 - 0.5, // 微微向上飄散
          size: random(3, 8),
          life: 255,
          r: pr, g: pg, b: pb
        });
      }
    }
  }
  
  // 更新與繪製魔法軌跡粒子
  noStroke();
  for (let i = cursorTrail.length - 1; i >= 0; i--) {
    let p = cursorTrail[i];
    p.x += p.vx;
    p.y += p.vy;
    p.life -= 8; // 粒子消散速度
    
    if (p.life <= 0) {
      cursorTrail.splice(i, 1);
    } else {
      let currentSize = p.size * (p.life / 255); // 粒子越接近消失，大小越小
      fill(p.r, p.g, p.b, p.life);
      drawingContext.shadowBlur = 10;
      drawingContext.shadowColor = color(p.r, p.g, p.b, p.life);
      circle(p.x, p.y, currentSize);
    }
  }
  drawingContext.shadowBlur = 0; // 重置發光效果

  // --- 繪製前景模糊漂浮葉片 (製造景深與視差) ---
  for (let leaf of fgLeaves) {
    leaf.update();
    leaf.display();
  }

  // --- 繪製開場淡入特效 (宛如在深海中慢慢睜開眼睛) ---
  if (frameCount < 100) {
    let fadeAlpha = map(frameCount, 0, 100, 255, 0);
    noStroke();
    fill(10, 30, 60, fadeAlpha); // 使用漸層背景的最深色
    rect(0, 0, width, height);
  }
}

// 當滑鼠按下時觸發
function mousePressed() {
  userStartAudio(); // 確保瀏覽器允許音效播放

  // 如果背景音樂已載入且還沒播放，就開始循環播放 (設定音量為 0.3 以免蓋過水滴聲)
  if (bgm && bgm.isLoaded() && !bgm.isPlaying()) {
    bgm.setVolume(0.3);
    bgm.loop();
  }
  for (let seed of seeds) {
    seed.checkClick();
  }
}

// 確保視窗縮放時介面自適應
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
  iframe.position(width / 2 + 50, 50);
  iframe.size(width / 2 - 100, height - 100);
}

// 播放水滴/氣泡聲
function playDropSound() {
  osc.freq(800);
  osc.freq(200, 0.15); // 短時間內音高快速下降，模擬水滴「啵」的一聲
  env.play();
}

// 漸層背景輔助函式
function setGradient(x, y, w, h, c1, c2) {
  noFill();
  for (let i = y; i <= y + h; i++) {
    let inter = map(i, y, y + h, 0, 1);
    let c = lerpColor(c1, c2, inter);
    stroke(c);
    line(x, i, x + w, i);
  }
}

// --- 類別定義 ---

// 週次種子 / 花朵節點
class Seed {
  constructor(x, y, weekNum, title, url, ptIdx) {
    this.baseX = x;
    this.x = x;
    this.y = y;
    this.ptIdx = ptIdx; // 在藤蔓陣列中的索引，用於同步搖曳
    this.weekNum = weekNum;
    this.title = title;
    this.url = url;
    this.baseSize = 25;
    this.isHovered = false;
    this.pulse = random(TWO_PI);
    this.clickAnim = 0; // 新增：點擊動畫計時器
    this.introScale = 0; // 新增：花朵綻放的入場動畫比例
  }

  updatePos(newX) {
    this.x = newX;
  }

  display() {
    // 花朵剛出現時的綻放動畫
    if (this.introScale < 1.0) {
      this.introScale += 0.05;
    }

    // 判斷滑鼠是否懸停在節點上
    this.isHovered = dist(mouseX, mouseY, this.x, this.y) < this.baseSize * 1.5;
    let currentSize = (this.baseSize + (this.isHovered ? 10 : sin(frameCount * 0.1 + this.pulse) * 3)) * this.introScale;

    push();
    translate(this.x, this.y);

    // --- Part 1: Animated Flower Base ---
    push(); // 為了讓文字不跟著旋轉，我們將花朵的繪製與變形包在獨立的 push/pop 中

    // 點擊時的動畫：依據 clickAnim 的數值進行彈性放大與旋轉
    if (this.clickAnim > 0) {
      // 綻放的感覺：利用 sin() 讓大小在 1.0 ~ 1.4 之間彈跳變化
      let animScale = 1 + sin(this.clickAnim * PI) * 0.4;
      scale(animScale);
      // 旋轉動畫：讓花朵在綻放時旋轉一圈
      rotate((1 - this.clickAnim) * TWO_PI);

      this.clickAnim -= 0.04; // 動畫計時器遞減，直到歸零
      if (this.clickAnim < 0) this.clickAnim = 0;
    }

    // 設定花朵發光效果
    drawingContext.shadowBlur = 30;
    drawingContext.shadowColor = color(130, 100, 255); // 仙境般的藍紫色光暈

    noStroke(); // 移除邊框，讓花瓣更柔和真實

    // 第一層：外層大花瓣 (深藍紫)
    fill(this.isHovered ? color(140, 120, 255, 220) : color(160, 140, 255, 220));
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.05) {
      // 利用 0.5 + 0.5 * sin(...) 讓花瓣邊緣的凹陷更深
      let r = currentSize * 1.1 * (0.5 + 0.5 * sin(5 * a));
      vertex(r * cos(a), r * sin(a));
    }
    endShape(CLOSE);

    // 第二層：中層花瓣 (粉紫色，交錯角度)
    push();
    rotate(PI / 5); // 旋轉 36 度，讓上下層的 5 片花瓣完美交錯
    fill(this.isHovered ? color(180, 160, 255, 230) : color(200, 180, 255, 230));
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.05) {
      let r = currentSize * 0.85 * (0.6 + 0.4 * sin(5 * a));
      vertex(r * cos(a), r * sin(a));
    }
    endShape(CLOSE);
    pop();

    // 第三層：內層小花瓣 (近乎白色的淺亮藍紫，增加中心立體感)
    fill(this.isHovered ? color(220, 230, 255) : color(240, 240, 255));
    beginShape();
    for (let a = 0; a < TWO_PI; a += 0.05) {
      let r = currentSize * 0.5 * (0.7 + 0.3 * sin(5 * a));
      vertex(r * cos(a), r * sin(a));
    }
    endShape(CLOSE);

    // 花蕊中心 (保留金黃色，與藍紫色形成漂亮的對比點綴)
    drawingContext.shadowBlur = 15;
    drawingContext.shadowColor = color(255, 255, 150); // 柔和的黃光
    fill(255, 200, 50);
    circle(0, 0, currentSize * 0.4); // 花蕊縮小一點以配合多層次花瓣
    pop(); // --- 動畫變形結束 ---

    // --- Part 2: 繪製不會旋轉的文字 ---
    // 繪製文字前關閉發光效果，避免字體糊掉不易閱讀
    drawingContext.shadowBlur = 0;

    // 顯示週次文字
    fill(50);
    textAlign(CENTER, CENTER);
    textSize(max(1, currentSize * 0.4)); // 確保字體大小至少大於 0
    textStyle(BOLD);
    text("W" + this.weekNum, 0, 0);

    // Hover 時顯示作品標題的 Tooltip
    if (this.isHovered) {
      fill(255, 255, 255, 210);
      stroke(100);
      strokeWeight(1);
      rectMode(CENTER);
      rect(0, -currentSize - 20, textWidth(this.title) + 30, 30, 15);
      fill(0);
      noStroke();
      textSize(14);
      text(this.title, 0, -currentSize - 20);
    }
    pop();
  }

  checkClick() {
    if (this.isHovered) {
      this.clickAnim = 1.0;                // 啟動點擊放大與旋轉動畫
      playDropSound();                     // 播放水滴音效
      
      // 噴發紫色煙火光點
      for (let i = 0; i < 15; i++) {
        sparkles.push(new Sparkle(this.x, this.y));
      }

      iframe.style('opacity', '0');        // 步驟 1：先讓 iframe 淡出並往右滑退
      iframe.style('transform', 'translateX(50px)');
      setTimeout(() => {
        iframe.attribute('src', this.url); // 步驟 2：0.5 秒後更換網址，新網頁載入完成會自動觸發 onload 進行滑入
      }, 500);
    }
  }
}

// --- 點擊產生的紫色光點 (煙火特效) 類別 ---
class Sparkle {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    let angle = random(TWO_PI);
    let speed = random(3, 8); // 噴發的初始速度
    this.vx = cos(angle) * speed;
    this.vy = sin(angle) * speed;
    this.life = 255;
    this.size = random(3, 7);
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.vy += 0.15;  // 加入些微重力，讓光點有往下掉落的感覺
    this.vx *= 0.95;  // 空氣阻力讓 X 軸慢慢減速
    this.vy *= 0.95;  // 空氣阻力讓 Y 軸慢慢減速
    this.life -= 8;   // 每幀減少生命值 (產生淡出效果)
  }

  display() {
    noStroke();
    // 藍紫色光點，透明度綁定 life 變數
    fill(180, 100, 255, this.life);
    drawingContext.shadowBlur = 20;
    drawingContext.shadowColor = color(180, 100, 255, this.life);
    circle(this.x, this.y, this.size);
  }
}

// --- 魔法水母類別 ---
class Jellyfish {
  constructor() {
    this.x = random(width);
    this.y = random(height, height + 200); // 讓牠們從畫面偏下方開始出現
    this.size = random(25, 45);            // 隨機決定水母傘狀體大小
    this.speedY = random(0.5, 1.2);        // 緩慢上升的速度
    this.noiseOffsetX = random(1000);      // 左右漂浮的噪聲偏移
    // 提亮水母：使用更夢幻的霓虹粉紫、水藍與純白交織，並提高透明度
    this.color = color(random(160, 255), random(220, 255), 255, 210);
    // 為 5 條觸手產生獨立的波浪偏移量
    this.tentacleOffsets = [random(1000), random(1000), random(1000), random(1000), random(1000)];
  }

  update() {
    this.y -= this.speedY; // 緩慢上升
    // 利用 noise 產生平滑的左右漂移，模擬水流
    this.x += map(noise(this.noiseOffsetX, frameCount * 0.005), 0, 1, -1.5, 1.5);

    // 如果游出畫面頂端，就從底部重新產生，保持畫面生氣
    if (this.y < -150) {
      this.y = height + 150;
      this.x = random(width);
    }
  }

  display() {
    push(); // push 和 pop 能夠確保水母的陰影、縮放特效不會污染到其他物件
    translate(this.x, this.y);
    
    // 呼吸動畫：水母的傘狀體會隨時間收縮和擴張，產生「推進」的游動感
    let pulse = sin(frameCount * 0.04 + this.noiseOffsetX);
    let scaleX = 1 + pulse * 0.1;  // 橫向微幅擴縮
    let scaleY = 1 - pulse * 0.15; // 縱向收縮，模擬往前推水的動力
    scale(scaleX, scaleY);
    
    // 畫水母的傘狀體 (上半部圓弧)
    noStroke();
    fill(this.color);
    // 增強水母外層傘狀體的發光範圍
    drawingContext.shadowBlur = 40;
    drawingContext.shadowColor = this.color;
    arc(0, 0, this.size, this.size * 0.9, PI, TWO_PI, CHORD);
    
    // 繪製水母高光內核，增加夢幻的立體發光感
    fill(255, 230);
    drawingContext.shadowBlur = 15;
    arc(0, 0, this.size * 0.5, this.size * 0.45, PI, TWO_PI, CHORD);

    // 畫 5 條彎曲的觸手
    stroke(this.color);
    strokeWeight(1.5);
    noFill();
    drawingContext.shadowBlur = 10;
    
    for (let i = 0; i < 5; i++) {
      let startX = map(i, 0, 4, -this.size * 0.35, this.size * 0.35); // 分佈在傘底
      beginShape();
      for (let ty = 0; ty <= this.size * 1.8; ty += 5) {
        // 觸手隨波浪飄動
        let tx = startX + sin(frameCount * 0.03 + this.tentacleOffsets[i] + ty * 0.08) * 6;
        curveVertex(tx, ty);
        // 頭尾重複頂點讓 curveVertex 曲線能確實連接到端點
        if (ty === 0 || ty >= this.size * 1.8 - 5) curveVertex(tx, ty);
      }
      endShape();
    }
    pop();
  }
}

// --- 前景模糊葉片類別 (製造景深感) ---
class ForegroundLeaf {
  constructor() {
    this.x = random(width);
    this.y = random(height, height + 400); // 從畫面下方進入
    this.size = random(50, 120);           // 尺寸較大，模擬靠近鏡頭
    this.speedY = random(1.5, 3.5);        // 上升速度較快 (視差 Parallax 效果)
    this.noiseOffsetX = random(1000);
    this.angle = random(TWO_PI);
    this.rotSpeed = random(-0.02, 0.02);
    this.blurAmount = random(4, 10);       // 隨機模糊程度
  }

  update() {
    this.y -= this.speedY;
    // 左右微微飄移
    this.x += map(noise(this.noiseOffsetX, frameCount * 0.01), 0, 1, -2, 2);
    this.angle += this.rotSpeed; // 緩慢旋轉

    // 飄出畫面頂端後，回到畫面最下方重置
    if (this.y < -this.size) {
      this.y = height + this.size;
      this.x = random(width);
    }
  }

  display() {
    push();
    translate(this.x, this.y);
    rotate(this.angle);
    
    // 魔法關鍵：使用 Canvas 原生的 filter 產生高斯模糊 (失焦感)
    drawingContext.filter = `blur(${this.blurAmount}px)`;
    
    noStroke();
    fill(30, 100, 60, 150); // 帶有透明度的深翠綠色
    
    // 繪製一片簡單的雙弧線葉子
    beginShape();
    vertex(0, -this.size / 2);
    quadraticVertex(this.size / 2, 0, 0, this.size / 2);
    quadraticVertex(-this.size / 2, 0, 0, -this.size / 2);
    endShape(CLOSE);
    
    drawingContext.filter = 'none'; // 畫完記得重置，以免模糊到其他物件
    pop();
  }
}

// --- 動態海草類別 (具有粗細漸變、顏色漸層與多層次分支) ---
class Seaweed {
  constructor(x, h) {
    this.x = x;
    this.strands = [];
    // 每株海草由 2 到 4 條隨機分支組成，增加叢生感
    let numStrands = floor(random(2, 5));
    for (let i = 0; i < numStrands; i++) {
      this.strands.push({
        offsetX: random(-15, 15),     // 分支的 X 軸位置偏移
        noiseOffset: random(1000),    // 獨立的搖擺步調
        maxH: h * random(0.6, 1.2),   // 每條分支高度略有不同
        baseW: random(25, 45),        // 粗細更明顯：讓底部更寬 (25~45px)
        // 漸層底色：明亮的翠綠色，並提高透明度避免遮擋主藤蔓
        colorBottom: color(random(40, 80), random(140, 190), random(80, 130), 110),
        // 漸層頂色：螢光透亮的青綠色，透明度更高
        colorTop: color(random(100, 160), random(220, 255), random(150, 200), 60)
      });
    }
  }

  display() {
    push();
    strokeCap(ROUND); // 讓海草邊緣與頂端保持圓潤
    
    // 分別繪製這株海草的每一條分支
    for (let strand of this.strands) {
      let prevX = this.x + strand.offsetX;
      let prevY = height;
      
      // 逐段畫線，產生完美的粗細與顏色漸層
      for (let i = 10; i <= strand.maxH; i += 10) {
        let t = i / strand.maxH; // 計算目前高度比例 (0.0 ~ 1.0)
        
        // 1. 水流的整體緩慢推力 (Global sway)
        let currentSway = sin(frameCount * 0.01 + strand.noiseOffset) * 1.5;
        
        // 2. 海草本身的柔軟扭動，利用 noise 讓節點順著水流往上偏移 (Organic drift)
        let organicDrift = (noise(strand.noiseOffset, i * 0.015 - frameCount * 0.008) - 0.5) * 6;
        
        // 將 X 軸偏移量「累加」，產生真實植物柔軟彎曲、隨波逐流的效果
        let currentX = prevX + currentSway + organicDrift;
        let currentY = height - i;
        
        // 利用 lerp 產生漸變，並加上像呼吸一樣的微幅縮放 (breathe)
        let breathe = sin(frameCount * 0.08 + strand.noiseOffset) * 2.5;
        
        // 新增：沿著海草高度產生粗細的曲線波浪 (產生約 3 個起伏的波紋)
        let thicknessWave = sin(t * PI * 6) * 8; // 加大波浪起伏，讓粗細的節點變化更明顯
        // 將原本死板的直線遞減 (t) 改為帶有曲線的遞減 (pow)，讓底部胖的比例多一點
        let smoothT = pow(t, 1.5); 
        let currentW = lerp(strand.baseW, 5, smoothT) + breathe + thicknessWave;
        currentW = max(currentW, 1.5); // 確保變形後最細不會小於 1.5px
        
        let currentC = lerpColor(strand.colorBottom, strand.colorTop, t);
        
        strokeWeight(currentW);
        stroke(currentC);
        line(prevX, prevY, currentX, currentY);
        
        prevX = currentX;
        prevY = currentY;
      }
    }
    pop();
  }
}

// --- 螢光小粒子 (螢火蟲) 類別 ---
class Firefly {
  constructor() {
    this.x = random(width);
    this.y = random(height);
    this.size = random(2, 4);
    this.speedY = random(0.5, 1.5);
    this.noiseOffsetX = random(1000); // 讓每顆粒子有不同的搖擺步調
    this.pulseRate = random(0.02, 0.05); // 呼吸閃爍的速度
    // 偏黃綠色的仙境螢光
    this.r = random(180, 255);
    this.g = random(220, 255);
    this.b = random(100, 150);
  }

  update() {
    this.y -= this.speedY; // 往上飄
    this.x += map(noise(this.noiseOffsetX, frameCount * 0.01), 0, 1, -1.5, 1.5); // 左右微晃

    // 如果飄出畫面頂部，從底部重新出現
    if (this.y < -10) {
      this.y = height + 10;
      this.x = random(width);
    }
  }

  display() {
    // 利用 sin() 函數產生像呼吸一樣的透明度變化
    let alpha = map(sin(frameCount * this.pulseRate + this.noiseOffsetX), -1, 1, 50, 255);
    
    noStroke();
    fill(this.r, this.g, this.b, alpha);
    
    // 設定粒子發光效果
    drawingContext.shadowBlur = 15;
    drawingContext.shadowColor = color(this.r, this.g, this.b);
    
    circle(this.x, this.y, this.size);
  }
}

// --- 仙境光束 (God Ray / 耶穌光) 類別 ---
class GodRay {
  constructor() {
    this.x = random(width * -0.2, width * 1.2); // 允許光束起點在畫面外
    this.w = random(100, 350);                  // 光束寬度 (隨機粗細)
    this.angle = random(-0.2, 0.2);             // 光束傾斜角度
    this.noiseOffset = random(1000);            // 左右搖擺的隨機起點
    this.speed = random(0.002, 0.006);          // 搖擺與呼吸的緩慢速度
  }

  display() {
    // 利用 noise 產生平滑的左右飄移，模擬水波折射
    let sway = (noise(this.noiseOffset, frameCount * this.speed) - 0.5) * 400;
    let currentX = this.x + sway;
    
    // 利用 sin 產生光線強弱的呼吸感 (Alpha 介於 0 ~ 0.12 之間)
    let alpha = map(sin(frameCount * this.speed * 4 + this.noiseOffset), -1, 1, 0, 0.12);

    push();
    noStroke();
    // 使用 Canvas 原生的線性漸層 API 來製作由上而下淡出的柔和光束
    let gradient = drawingContext.createLinearGradient(currentX, 0, currentX + this.angle * height, height);
    gradient.addColorStop(0, `rgba(180, 230, 255, ${alpha})`); // 頂部帶有冰藍色的柔光
    gradient.addColorStop(1, `rgba(180, 230, 255, 0)`);        // 底部完全透明消失
    drawingContext.fillStyle = gradient;

    // 繪製傾斜且底部微微散開的光束多邊形
    beginShape();
    vertex(currentX - this.w / 2, 0);
    vertex(currentX + this.w / 2, 0);
    vertex(currentX + this.angle * height + this.w * 1.5, height); // 底部稍微散開產生擴散感
    vertex(currentX + this.angle * height - this.w * 1.5, height);
    endShape(CLOSE);
    pop();
  }
}
