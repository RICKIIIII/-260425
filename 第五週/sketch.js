let seagrasses = [];
let palette = ['#f04282', '#ce6490', '#2db444', '#fbb13c', '#49c4d4', '#da592f' ];
let bubbles = [];
let popSound;
let fishes = [];
let fishPalette = ['#ff9f1c', '#ffbf69', '#ffffff', '#cbf3f0', '#2ec4b6']; // 魚的專屬配色(橘、白、青綠)

// 預先載入音效檔案
function preload() {
  // 若還沒有音效檔或遇到 CORS 限制，先將這行註解掉就不會卡在 Loading
  // popSound = loadSound('pop.mp3');
}

function setup() {
  createCanvas(windowWidth, windowHeight);
  
  // 初始化 80 條水草的專屬屬性
  for (let i = 0; i < 80; i++) {
    seagrasses.push({
      xRatio: map(i, 0, 79, 0, 1),      // 確保 80 條均勻分佈在視窗左邊(0)到最右邊(1)
      color: random(palette),           // 顏色：亂數抽取指定的五種顏色
      thickness: random(40, 50),        // 亂數決定粗細 40~50
      grassHeight: random(0.2, 0.45),   // 高度：亂數決定高度佔視窗 20%~45%
      swayFrequency: random(0.001, 0.005), // 搖晃頻率：亂數決定每一條的搖晃頻率
      noiseOffset: random(1000)         // 亂數波形起點，讓每條搖晃方向不同步
    });
  }
  
  // 初始化 60 顆泡泡
  for (let i = 0; i < 60; i++) {
    bubbles.push({
      x: random(width),
      y: random(height, height + 500),  // 初始時散佈在視窗底部或更下方
      size: random(10, 30),             // 亂數決定泡泡大小 (稍微調大以便看見反光)
      speed: random(1, 3),              // 亂數決定泡泡上升速度
      noiseOffsetX: random(1000),       // 用於產生左右漂浮的獨立錯位
      popY: random(height * 0.1, height * 0.8), // 亂數決定這顆泡泡會破掉的隨機高度
      state: 'rising',                  // 狀態：'rising' (上升中) 或 'popping' (破裂中)
      popRadius: 0,                     // 破裂動畫的當前擴散半徑
      popAlpha: 0                       // 破裂動畫的當前透明度
    });
  }
  
  // 初始化 15 隻幾何魚
  for (let i = 0; i < 15; i++) {
    let isTinyFast = random() > 0.8; // 有 20% 的機率產生特別小且游得快的魚
    fishes.push({
      x: random(width),
      y: random(height * 0.1, height * 0.8),
      size: isTinyFast ? random(10, 20) : random(30, 60),   // 小魚尺寸 10~20，一般魚 30~60
      speed: isTinyFast ? random(4, 7) : random(1, 2.5),    // 小魚速度 4~7，一般魚 1~2.5
      direction: random() > 0.5 ? 1 : -1, // 隨機決定方向：1 表示向右，-1 表示向左
      color: random(fishPalette),       // 隨機抽取魚的顏色
      noiseOffsetY: random(1000)        // 用於產生上下平滑起伏的偏移量
    });
  }
}

function draw() {
  // 每次重繪背景前需切換回預設的混合模式，否則背景色會不斷疊加
  blendMode(BLEND);
  
  // 清除上一幀的畫面，這步非常重要，否則半透明背景會不斷疊加變成不透明
  clear(); 
  // 畫上帶有 0.3 (約 30%) 透明度的背景色，原本 #e3f2fd 對應的 RGB 為 227, 242, 253
  background('rgba(227, 242, 253, 0.3)');
  
  // 繪製魚群 (畫在水草之前，這樣水草的 MULTIPLY 效果會疊在魚身上，產生深度感)
  noStroke();
  for (let i = 0; i < fishes.length; i++) {
    let f = fishes[i];
    
    // 更新魚的 X 軸位置
    f.x += f.speed * f.direction;
    // 利用 noise 讓魚在 Y 軸上產生微微的上下起伏游動感
    let currentY = f.y + map(noise(f.noiseOffsetY, frameCount * 0.01), 0, 1, -30, 30);
    
    fill(f.color);
    push(); // 儲存目前的畫布狀態
    translate(f.x, currentY); // 將畫布中心移動到魚的座標
    if (f.direction === -1) {
      scale(-1, 1); // 如果魚向左游，將畫布水平翻轉，就不需要重算反向座標
    }
    
    // 組合幾何形狀畫出魚：身體 (橢圓) + 尾巴 (三角形)
    ellipse(0, 0, f.size, f.size * 0.4);
    triangle(-f.size * 0.4, 0, -f.size * 0.8, -f.size * 0.3, -f.size * 0.8, f.size * 0.3);
    
    // 魚的眼睛
    fill(50);
    circle(f.size * 0.25, -f.size * 0.05, f.size * 0.1);
    pop(); // 恢復畫布狀態，以免影響下一隻魚
    
    // 當魚游出畫面邊界時，讓牠從畫面的另一邊重新出現
    if (f.direction === 1 && f.x > width + f.size) {
      f.x = -f.size;
      f.y = random(height * 0.1, height * 0.8);
    } else if (f.direction === -1 && f.x < -f.size) {
      f.x = width + f.size;
      f.y = random(height * 0.1, height * 0.8);
    }
  }

  // 設定混合模式為 MULTIPLY，讓水草交疊處的顏色自然加深
  blendMode(MULTIPLY);
  
  noFill();
  
  // 一次畫出 80 條水草
  for (let i = 0; i < seagrasses.length; i++) {
    let sg = seagrasses[i];
    
    // 使用設定好的 color 屬性，並加上 150 (約 60%) 的透明度
    let c = color(sg.color);
    c.setAlpha(100);
    stroke(c);
    strokeWeight(sg.thickness);
    
    beginShape();
    let basePath = width * sg.xRatio;         // 計算這根水草的實際 X 座標
    let topY = height * (1 - sg.grassHeight); // 依照專屬高度計算這根水草能長到的最高點 Y 座標
    
    for (let y = height; y >= topY; y -= 60) {
      // 將頂部最大振幅從 100 提高到 250，增加水草的晃動距離
      let amplitude = map(y, height, topY, 0, 200);
      
      // 加入 sg.noiseOffset 和獨立的 swayFrequency，呈現各自獨特的搖曳感
      let n = noise(y * 0.005 + sg.noiseOffset, frameCount * sg.swayFrequency);
      
      let xoffset = map(n, 0, 1, -amplitude, amplitude);
      let x = basePath + xoffset;
      curveVertex(x, y);
      
      if (y === height) {
        curveVertex(x, y);
      }
      if (y - 60 < topY) {
        curveVertex(x, y);
      }
    }
    endShape();
  }
  
  // 在水草畫完之後，切換回預設混合模式來畫泡泡，讓泡泡能覆蓋在水草上方
  blendMode(BLEND);
  
  for (let i = 0; i < bubbles.length; i++) {
    let b = bubbles[i];
    
    if (b.state === 'rising') {
      // 泡泡上升與明顯的 S 型曲線漂動
      b.y -= b.speed;
      // 結合 sin() 函數產生流暢的左右搖擺，並利用 noise() 給予每顆泡泡不同的搖晃幅度
      let swayAmp = map(noise(b.noiseOffsetX), 0, 1, 0.5, 3.5);
      b.x += sin(frameCount * 0.03 + b.noiseOffsetX) * swayAmp;
      
      // 繪製水泡本體：無邊框，白色，透明度 0.5 (255 * 0.5 ≈ 127)
      noStroke();
      fill(255, 127);
      circle(b.x, b.y, b.size);
      
      // 繪製左上角反光亮點：白色，透明度 0.8 (255 * 0.8 ≈ 204)
      fill(255, 204);
      circle(b.x - b.size * 0.2, b.y - b.size * 0.2, b.size * 0.3);
      
      // 檢查是否到達破裂高度 (popY)
      if (b.y < b.popY) {
        b.state = 'popping';  // 切換為破裂狀態
        b.popRadius = b.size; // 設定破裂起始半徑為泡泡原本大小
        b.popAlpha = 200;     // 設定破裂起始的線條透明度
        
        let pitch = random(0.8, 1.5);
        let volume = random(0.05, 0.3);
        // 音效播放的地方也需要一併註解掉避免報錯
        // popSound.play(0, pitch, volume);
      }
    } else if (b.state === 'popping') {
      // 繪製破裂動畫 (向外擴散並淡出的圓圈)
      noFill();
      stroke(255, b.popAlpha);
      strokeWeight(2);
      circle(b.x, b.y, b.popRadius);
      
      // 更新破裂動畫的狀態 (擴大並淡出)
      b.popRadius += 1.5; 
      b.popAlpha -= 8;    
      
      // 當破裂動畫完全透明後，將這顆泡泡重置回視窗最底部
      if (b.popAlpha <= 0) {
        b.state = 'rising';
        b.y = height + random(10, 50);
        b.x = random(width);
        b.size = random(10, 30);
        b.popY = random(height * 0.1, height * 0.8); // 重新決定下次破裂的高度
      }
    }
  }
}

// 當視窗大小改變時，自動重新調整畫布大小，確保維持全螢幕
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}
