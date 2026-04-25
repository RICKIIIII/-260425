let shapes = [];
let bubbles = [];
let song;
let amplitude;
// 外部定義的二維陣列，做為多邊形頂點的基礎座標
let points = [
  [12, 0],   // 魚頭 (Nose)
  [6, -5],   // 頭頂 (Top head)
  [-4, -5],  // 背部 (Top body)
  [-12, -9], // 尾巴上端 (Top tail)
  [-8, 0],   // 尾巴凹陷處 (Tail center)
  [-12, 9],  // 尾巴下端 (Bottom tail)
  [-4, 5],   // 腹部 (Bottom body)
  [6, 5]     // 下顎 (Bottom head)
];

function setup() {
  // 使用 createCanvas(windowWidth, windowHeight) 建立符合視窗大小的畫布
  createCanvas(windowWidth, windowHeight);

  // 使用 loadSound() 載入音檔 (移至 setup 以避免若檔案讀取失敗導致畫面無法顯示)
  // 加入檢查確保 p5.sound 已載入，並處理載入失敗的情況
  if (typeof loadSound === 'function') {
    song = loadSound('midnight-quirk-255361.mp3', 
      () => console.log('Music loaded'), 
      (err) => console.error('Music load error:', err)
    );
  }

  // 將變數 amplitude 初始化為 new p5.Amplitude()
  if (typeof p5 !== 'undefined' && p5.Amplitude) {
    amplitude = new p5.Amplitude();
  }

  // 使用 for 迴圈產生 10 個形狀物件，並 push 到 shapes 陣列中
  for (let i = 0; i < 10; i++) {
    // 透過 map() 讀取全域陣列 points，將每個頂點的 x 與 y 分別乘上 10 到 30 之間的隨機倍率來產生變形
    let s = random(10, 30); // 產生一個統一的縮放比例，確保魚的形狀不會變形
    let shapePoints = points.map(p => {
      return {
        x: p[0] * s,
        y: p[1] * s
      };
    });

    let shape = {
      x: random(0, windowWidth), // 0 到 windowWidth 之間的隨機亂數
      y: random(0, windowHeight), // 0 到 windowHeight 之間的隨機亂數
      dx: random(-3, 3), // -3 到 3 之間的隨機亂數
      dy: random(-3, 3), // -3 到 3 之間的隨機亂數
      scale: random(1, 10), // 1 到 10 之間的隨機亂數
      color: color(random(255), random(255), random(255)), // 隨機生成的 RGB 顏色
      points: shapePoints
    };

    shapes.push(shape);
  }

  // 初始化氣泡物件
  for (let i = 0; i < 50; i++) {
    bubbles.push({
      x: random(width),
      y: random(height),
      size: random(5, 20),
      speed: random(0.5, 2)
    });
  }
}

function draw() {
  // 設定背景顏色為 '#ffcdb2'
  background('#ffcdb2');

  // 繪製並更新氣泡位置（放在魚群之前繪製，作為背景裝飾）
  push();
  noStroke();
  fill(255, 255, 255, 100); // 半透明白色
  for (let b of bubbles) {
    b.y -= b.speed; // 向上移動
    if (b.y < -b.size) { // 如果超出上方畫面，重置到底部
      b.y = height + b.size;
      b.x = random(width);
    }
    circle(b.x, b.y, b.size);
  }
  pop();

  // 設定邊框粗細 strokeWeight(2)
  strokeWeight(2);

  // 透過 amplitude.getLevel() 取得當前音量大小
  let level = 0;
  if (amplitude) {
    level = amplitude.getLevel();
  }

  // 使用 map() 函式將 level 從 (0, 1) 的範圍映射到 (0.5, 2) 的範圍
  let sizeFactor = map(level, 0, 1, 0.5, 2);

  // 使用 for...of 迴圈走訪 shapes 陣列中的每個 shape 進行更新與繪製
  for (let shape of shapes) {
    // 位置更新
    shape.x += shape.dx;
    shape.y += shape.dy;

    // 邊緣反彈檢查
    if (shape.x < 0 || shape.x > windowWidth) shape.dx *= -1;
    if (shape.y < 0 || shape.y > windowHeight) shape.dy *= -1;

    // 設定外觀
    fill(shape.color);
    stroke(shape.color);

    // 座標轉換與縮放
    push();
    translate(shape.x, shape.y);
    scale(sizeFactor); // 依照音樂音量縮放圖形
    beginShape();
    for (let p of shape.points) vertex(p.x, p.y);
    endShape(CLOSE);
    pop();
  }
}

function mousePressed() {
  userStartAudio();
  if (song && song.isLoaded() && !song.isPlaying()) {
    song.loop();
  }
}
