let shapes = [];
let song;
let amplitude;
let points = [[-3, 5], [5, 6], [4, -5], [-4, -3]]; // 定義基礎頂點的二維陣列

function preload() {
  // 預載音樂資源
  song = loadSound('midnight-quirk-255361.mp3');
}

function setup() {
  // 建立符合視窗大小的畫布
  createCanvas(windowWidth, windowHeight);
  
  // 初始化音量分析器與播放音樂
  amplitude = new p5.Amplitude();

  // 產生 10 個形狀物件
  for (let i = 0; i < 10; i++) {
    let shape = {
      x: random(0, windowWidth),
      y: random(0, windowHeight),
      dx: random(-3, 3),
      dy: random(-3, 3),
      scale: random(1, 10),
      color: color(random(255), random(255), random(255)),
      points: points.map(p => {
        return [p[0] * random(10, 30), p[1] * random(10, 30)];
      })
    };
    shapes.push(shape);
  }
}

function draw() {
  background('#ffcdb2');
  strokeWeight(2);

  // 取得當前音量並映射成縮放倍率
  let level = amplitude.getLevel();
  let sizeFactor = map(level, 0, 1, 0.5, 2);

  // 走訪所有形狀進行更新與繪製
  for (let shape of shapes) {
    // 1. 位置更新
    shape.x += shape.dx;
    shape.y += shape.dy;

    // 2. 邊緣反彈檢查
    if (shape.x < 0 || shape.x > windowWidth) {
      shape.dx *= -1;
    }
    if (shape.y < 0 || shape.y > windowHeight) {
      shape.dy *= -1;
    }

    // 3. 設定外觀
    fill(shape.color);
    stroke(shape.color);

    // 4. 座標轉換與縮放
    push();
    translate(shape.x, shape.y);
    scale(sizeFactor); // 依照音樂音量縮放
    
    // （可選）如果需要結合圖形本身的 scale 屬性，也可以再加一行 scale(shape.scale / 10);

    // 5. 繪製多邊形
    beginShape();
    for (let p of shape.points) {
      vertex(p[0], p[1]);
    }
    endShape(CLOSE);

    // 6. 狀態還原
    pop();
  }
}

function mousePressed() {
  // 將滑鼠點擊作為音樂播放與暫停的開關
  if (song.isPlaying()) {
    song.pause(); // 如果音樂正在播放，則暫停音樂
  } else {
    song.loop(); // 如果沒有播放，則開始循環播放
  }
}
