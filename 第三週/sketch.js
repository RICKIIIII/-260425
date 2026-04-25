function setup() {
  createCanvas(windowWidth, windowHeight);
  colorMode(HSB, 360, 100, 100, 1);

}

function draw() {
  background(85, 20, 90);
  noStroke(); // 移除邊框可以讓充滿螢幕的重疊畫面看起來更柔和
  for(let i=0; i<=width; i+=40){
    for(let j=0; j<=height; j+=40){
      var clr = color((frameCount+(i/width+j/height)*60)%360, 100, 100);
      clr.setAlpha((i/width+j/height)/2); // 綜合 X 與 Y 的位置來計算透明度
      fill(clr);
      ellipse(i, j, 50, 50);
    }
  }
}
