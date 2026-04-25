let input;
let slider;
let btn;
let isJittering = false; // 控制文字是否跳動的狀態變數
let sel; // 下拉式選單
let iframeContainer;
let tkuIframe;

function setup() {
  // 建立全螢幕畫布
  createCanvas(windowWidth, windowHeight);
  
  // 建立文字輸入框
  input = createInput('😂💕淡江大學😂💕');
  input.position(20, 20); // 將輸入框放置在畫布的左上角
  
  // 設定文字框的寬度與高度 (寬度暫設為 200px 以方便輸入，高度設為 25px)
  input.size(200, 25);
  input.style('font-size', '20px'); // 放大輸入框內的字體大小以配合框高
  input.style('border-radius', '10px'); // 將輸入框邊角改為圓角
  input.style('background-color', '#E1E5EE'); // 設定輸入框背景顏色
  input.style('color', '#736B92'); // 設定輸入框文字顏色

  // 建立文字大小滑桿 (範圍 15 到 80，預設值為 30)
  slider = createSlider(15, 80, 30);
  // 計算滑桿位置：X 為輸入框 X(20) + 寬度(200) + 距離(50) = 270
  // Y 為了對齊輸入框中心 (輸入框 Y=20，高度 25，中間點約 32.5)，將滑桿 Y 設為 22 以達視覺置中
  slider.position(270, 22);

  // 設定文字大小與垂直置中對齊
  textSize(30);
  textAlign(LEFT, TOP);
  
  // 建立文字跳動按鈕
  btn = createButton('文字跳動');
  // 計算按鈕位置：滑桿 X(270) + 預設寬度(約130) + 距離(50) = 450
  // 將 Y 設為 10，以便與前面的元件在垂直方向上視覺對齊
  btn.position(450, 10);
  btn.size(150, 50); // 按鈕寬度為 150，高度為 50
  btn.style('font-size', '20px'); // 按鈕內的文字大小為 20px
  
  // 當按鈕被按下時，切換跳動狀態的開關
  btn.mousePressed(() => isJittering = !isJittering);

  // 建立下拉式選單
  sel = createSelect();
  // 計算選單位置：按鈕 X(450) + 寬度(150) + 距離(50) = 650
  sel.position(650, 20);
  sel.option('😘💕❤️淡江大學😘💕');
  sel.option('👍教科系👍');
  sel.changed(changeSite); // 綁定更換網站的事件

  // 建立中央 DIV 容器，與視窗四周保持 200px 的距離
  iframeContainer = createDiv();
  iframeContainer.style('position', 'absolute');
  iframeContainer.style('top', '200px');
  iframeContainer.style('bottom', '200px');
  iframeContainer.style('left', '200px');
  iframeContainer.style('right', '200px');
  iframeContainer.style('box-shadow', '0px 0px 20px rgba(0,0,0,0.5)'); // 增加陰影讓它有浮層的質感
  iframeContainer.style('z-index', '10'); // 確保顯示在畫布上方
  iframeContainer.style('opacity', '0.9'); // 設定網頁透明度為 0.9

  // 在 DIV 中建立 iframe 嵌入指定的網頁
  tkuIframe = createElement('iframe');
  tkuIframe.attribute('src', 'https://www.tku.edu.tw');
  tkuIframe.style('width', '100%');
  tkuIframe.style('height', '100%');
  tkuIframe.style('border', 'none'); // 隱藏 iframe 的預設邊框
  tkuIframe.parent(iframeContainer); // 將 iframe 放入 DIV 容器中
}

function draw() {
  background('#424B54'); // 更改畫布背景顏色
  
  let str = input.value();
  
  if (str.length > 0) {
    let currentTextSize = slider.value();
    textSize(currentTextSize); // 根據滑桿數值動態設定畫布上的文字大小
    
    let tw = textWidth(str);
    // 避免字體寬度為 0 造成無窮迴圈
    if (tw > 0) {
      let colors = ['#333333', '#666a86', '#95b8d1', '#e8ddb5', '#edafb8']; // 定義指定色票
      // 將排與排之間的間隔設定為 20px，加上動態的文字高度 (即 y 每次增加 currentTextSize + 20)
      for (let y = 100; y < height; y += currentTextSize + 20) {
        let colIndex = 0; // 每一行開始時，將顏色索引歸零
        // 將左右字串之間的間隔縮小為 20px，X 軸每次遞增改為加上 tw + 20
        for (let x = 0; x < width; x += tw + 20) {
          fill(colors[colIndex % colors.length]); // 依序套用色票中的顏色
          
          // 根據 isJittering 狀態決定是否加入波浪偏移量，利用 sin 和 cos 搭配座標產生平滑的波浪移動
          let offsetX = isJittering ? sin(frameCount * 0.05 + y * 0.01) * 15 : 0;
          let offsetY = isJittering ? cos(frameCount * 0.05 + x * 0.01) * 15 : 0;
          text(str, x + offsetX, y + offsetY);
          colIndex++; // 遞增索引以切換到下一個顏色
        }
      }
    }
  }
}

// 當視窗大小改變時，同時更新畫布大小
function windowResized() {
  resizeCanvas(windowWidth, windowHeight);
}

// 當下拉式選單內容改變時觸發
function changeSite() {
  let val = sel.value();
  if (val === '😘💕❤️淡江大學😘💕') {
    tkuIframe.attribute('src', 'https://www.tku.edu.tw');
    input.value('😘💕❤️淡江大學😘💕');
  } else if (val === '👍教科系👍') {
    tkuIframe.attribute('src', 'https://www.et.tku.edu.tw/');
    input.value('👍教科系👍');
  }
}
