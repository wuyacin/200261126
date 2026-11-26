let bgImage; // 儲存背景圖片 bg/3.png
let bgOffsetX = 0; // 記錄背景水平捲動偏移量（負值代表背景往左移動）
let characterSprite; // 儲存角色一的精靈圖
let walkSprite; // 儲存角色一的走路精靈圖
let magicSprite; // 儲存角色一的施法精靈圖
let magicEffectSprite; // 儲存角色一的魔法特效精靈圖
let char2StopSprite; // 儲存角色二的站立/待機精靈圖（2/stop/stop.png）
let char2ActionSprite; // 儲存角色二的動作精靈圖（2/action/action.png）
let characterX; // 儲存角色一目前的水平中心位置
let isWalking = false; // 記錄角色是否已切換為走路動畫
let facingDirection = 1; // 記錄角色朝向（1 為右，-1 為左）
let isCasting = false; // 記錄角色是否正在播放施法動畫
let magicStartFrame = 0; // 記錄施法動畫開始時的畫面計數
let magicDirection = 1; // 記錄施法時鎖定的方向
let spaceIsDown = false; // 記錄空白鍵是否已按住以避免重複觸發
let activeEffects = []; // 儲存目前畫面上飛行中的魔法特效

let wasChar1NearChar2 = false; // 記錄上一幀角色一是否接近角色二（用來偵測剛進入感應範圍）
let currentQuestion = null; // 儲存目前的數學加法題目物件（包含題幹、四個選項、正確答案與已選狀態）
let optionButtons = []; // 儲存畫面上四個選項按鈕的座標與尺寸資訊
let feedbackType = null; // 記錄目前回饋特效類型（"fireworks" 為煙火、"lightning" 為閃電、null 為無）
let feedbackEndTime = 0; // 記錄回饋特效結束的時間戳記（毫秒）
let fireworkParticles = []; // 儲存煙火爆炸產生的粒子陣列
let lastFireworkLaunch = 0; // 記錄上一次發射煙火的時間戳記（毫秒）

const frameCountInSprite = 10; // 設定角色一精靈圖包含的影格數
const frameWidth = 139.5; // 設定角色一每個影格的寬度（1395 除以 10）
const frameHeight = 196; // 設定角色一每個影格的高度
const walkFrameCount = 9; // 設定走路精靈圖包含的影格數
const walkFrameWidth = 1246 / walkFrameCount; // 計算走路動畫每格的寬度
const walkFrameHeight = 198; // 設定走路動畫每格的高度
const magicFrameCount = 4; // 設定施法精靈圖包含的影格數
const magicFrameWidth = 1039 / magicFrameCount; // 計算施法動畫每格的寬度
const magicFrameHeight = 146; // 設定施法動畫每格的高度
const effectFrameCount = 5; // 設定魔法特效精靈圖包含的影格數
const effectFrameWidth = 740 / effectFrameCount; // 計算魔法特效每格的寬度
const effectFrameHeight = 19; // 設定魔法特效每格的高度
const framesPerStep = 8; // 設定動畫每隔幾個畫面更新一格

const char2StopFrameCount = 8; // 設定角色二待機精靈圖包含的影格數
const char2StopSpriteWidth = 699; // 設定角色二待機精靈圖的全寬
const char2StopFrameWidth = char2StopSpriteWidth / char2StopFrameCount; // 計算角色二待機精靈圖每格寬度（699 / 8）
const char2StopFrameHeight = 190; // 設定角色二待機精靈圖的高度

const char2ActionFrameCount = 14; // 設定角色二動作精靈圖包含的影格數
const char2ActionSpriteWidth = 1871; // 設定角色二動作精靈圖的全寬
const char2ActionFrameWidth = char2ActionSpriteWidth / char2ActionFrameCount; // 計算角色二動作精靈圖每格寬度（1871 / 14）
const char2ActionFrameHeight = 177; // 設定角色二動作精靈圖的高度

function preload() { // 在畫布建立前載入圖片資源
  bgImage = loadImage("bg/3.png"); // 載入背景圖片 bg/3.png
  characterSprite = loadImage("1/stop/stop.png"); // 載入角色一的十格精靈圖
  walkSprite = loadImage("1/walk/walk.png"); // 載入角色一的九格走路精靈圖
  magicSprite = loadImage("1/magic/magic.png"); // 載入角色一的四格施法精靈圖
  magicEffectSprite = loadImage("1/magic_effect/magic_effect.png"); // 載入五格魔法特效精靈圖
  char2StopSprite = loadImage("2/stop/stop.png"); // 載入角色二的八格待機精靈圖
  char2ActionSprite = loadImage("2/action/action.png"); // 載入角色二的十四格動作精靈圖
} // 結束圖片載入函式

function setup() { // 初始化畫布與繪圖模式
  createCanvas(windowWidth, windowHeight); // 建立符合視窗尺寸的畫布
  imageMode(CENTER); // 讓座標代表影格的中心點
  characterX = (width * 2) / 3; // 將角色一初始位置設在畫布寬度的三分之二處
  frameRate(60); // 將動畫更新速率設定為每秒六十格
} // 結束初始化函式

function generateMathQuestion() { // 產生一題隨機數學加法選擇題
  const numA = floor(random(10, 50)); // 隨機產生第一個加數（10 到 49）
  const numB = floor(random(10, 50)); // 隨機產生第二個加數（10 到 49）
  const correctAnswer = numA + numB; // 計算正確總和
  const optionsSet = new Set([correctAnswer]); // 使用 Set 集合確保四個選項數字不重複
  while (optionsSet.size < 4) { // 持續產生干擾選項直到湊滿四個不同數字
    const offset = random([-12, -10, -5, -3, -2, -1, 1, 2, 3, 5, 10, 12]); // 隨機挑選差值產生合理的干擾答案
    const candidate = correctAnswer + offset; // 計算候選干擾數字
    if (candidate > 0) { // 確保選項皆為正整數
      optionsSet.add(candidate); // 將候選數字加入選項集合
    } // 結束正整數檢查
  } // 結束選項產生迴圈
  const options = shuffle(Array.from(optionsSet)); // 將四個選項轉為陣列並隨機洗牌順序
  currentQuestion = { // 儲存新產生的題目物件
    prompt: `${numA} + ${numB} = ?`, // 題目顯示文字
    options: options, // 四個選項數值陣列
    answer: correctAnswer, // 正確答案數值
    selectedOption: null, // 記錄學習者點選的答案（尚未作答為 null）
    isCorrect: null // 記錄是否答對（尚未作答為 null）
  }; // 結束題目物件賦值
} // 結束產生數學題目函式

function triggerFireworksBurst(x, y) { // 在指定座標產生一團彩色煙火粒子
  const palette = ["#FF3B30", "#FF9500", "#FFCC00", "#34C759", "#00C7BE", "#5AC8FA", "#AF52DE", "#FF2D55"]; // 定義煙火彩色盤
  const burstColor = random(palette); // 為本團煙火隨機挑選主色
  for (let i = 0; i < 48; i++) { // 產生 48 顆向四周放射的煙火火花粒子
    const angle = random(TWO_PI); // 隨機決定粒子飛散角度
    const speed = random(2, 8.5); // 隨機決定粒子初始擴散速度
    fireworkParticles.push({ // 將粒子加入粒子陣列
      x: x, // 粒子初始 X 座標
      y: y, // 粒子初始 Y 座標
      vx: cos(angle) * speed, // 粒子水平速度分量
      vy: sin(angle) * speed, // 粒子垂直速度分量
      alpha: 255, // 粒子初始不透明度
      size: random(4, 8), // 粒子大小
      color: random() > 0.3 ? burstColor : random(palette) // 混合主色與跳色增加層次感
    }); // 結束粒子物件建立
  } // 結束粒子建立迴圈
} // 結束煙火爆發函式

function drawFireworksEffect() { // 繪製三秒期間持續施放的煙火特效
  if (millis() - lastFireworkLaunch > 380) { // 每隔 0.38 秒在畫布上半部隨機施放一發新煙火
    triggerFireworksBurst(random(width * 0.15, width * 0.85), random(height * 0.12, height * 0.48)); // 觸發煙火爆發
    lastFireworkLaunch = millis(); // 更新最近一次施放煙火的時間
  } // 結束定時施放煙火判斷
  push(); // 暫存繪圖狀態
  noStroke(); // 煙火粒子不繪製外框
  for (let i = fireworkParticles.length - 1; i >= 0; i--) { // 由後往前更新所有煙火粒子
    const p = fireworkParticles[i]; // 取得目前粒子
    p.x += p.vx; // 更新粒子水平位置
    p.y += p.vy; // 更新粒子垂直位置
    p.vy += 0.08; // 套用微弱重力使煙火自然下墜
    p.vx *= 0.98; // 套用空氣阻力減緩水平擴散
    p.alpha -= 4.2; // 逐漸降低粒子透明度使其淡出
    if (p.alpha <= 0) { // 若粒子已完全透明則移除
      fireworkParticles.splice(i, 1); // 從陣列中刪除該粒子
      continue; // 繼續處理下一顆粒子
    } // 結束粒子移除判斷
    const c = color(p.color); // 建立 p5 顏色物件
    c.setAlpha(p.alpha); // 設定粒子目前透明度
    fill(c); // 設定填充顏色
    circle(p.x, p.y, p.size); // 繪製圓形煙火火花
  } // 結束粒子更新迴圈
  pop(); // 還原繪圖狀態
} // 結束煙火特效繪製函式

function drawLightningEffect() { // 繪製三秒期間的閃電特效
  push(); // 暫存繪圖狀態
  const flashAlpha = random() > 0.55 ? random(40, 110) : 0; // 隨機產生雷電閃光螢幕亮度
  if (flashAlpha > 0) { // 當處於閃光瞬間時繪製全螢幕微閃白光
    noStroke(); // 不繪製外框
    fill(255, 255, 230, flashAlpha); // 使用淡黃白色半透明閃光
    rectMode(CORNER); // 設定矩形從左上角繪製
    rect(0, 0, width, height); // 覆蓋整個畫布產生閃電強光感
  } // 結束全螢幕閃光判斷
  if (frameCount % 4 === 0 || frameCount % 4 === 1) { // 讓閃電光束快速閃爍出現
    const boltCount = floor(random(1, 3)); // 每次同時產生 1 到 2 道閃電
    for (let b = 0; b < boltCount; b++) { // 迴圈繪製每道閃電
      let currX = random(width * 0.2, width * 0.8); // 閃電頂端起始 X 座標
      let currY = 0; // 閃電從畫布最上方劈下
      const segments = 12; // 將閃電切分為 12 段折線
      const stepY = (height * 0.85) / segments; // 計算每段垂直前進距離
      const points = [{ x: currX, y: currY }]; // 儲存閃電折線頂點陣列
      for (let s = 0; s < segments; s++) { // 逐段計算鋸齒狀閃電節點
        currX += random(-45, 45); // 水平方向隨機左右劇烈偏移
        currY += stepY; // 垂直方向向下延伸
        points.push({ x: currX, y: currY }); // 加入頂點陣列
      } // 結束折線節點計算
      noFill(); // 閃電線條不填滿內部
      stroke(140, 210, 255, 130); // 外層藍色電暈發光色
      strokeWeight(12); // 設定外層電暈粗細
      beginShape(); // 開始繪製外層發光折線
      for (const pt of points) vertex(pt.x, pt.y); // 依序加入頂點
      endShape(); // 結束外層發光折線繪製

      stroke(255, 255, 255, 245); // 內層亮白色閃電核心色
      strokeWeight(4); // 設定內層核心線條粗細
      beginShape(); // 開始繪製內層核心折線
      for (const pt of points) vertex(pt.x, pt.y); // 依序加入頂點
      endShape(); // 結束內層核心折線繪製
    } // 結束多道閃電迴圈
  } // 結束閃電閃爍頻率控制
  pop(); // 還原繪圖狀態
} // 結束閃電特效繪製函式

function drawQuizBox() { // 繪製畫布上方中央的透明度 90 黃色數學題目方框與四個選項按鈕
  if (!currentQuestion) return; // 若目前沒有題目則直接返回

  const boxWidth = width / 3; // 方框寬度為整個畫布寬度的 1/3
  const boxHeight = height / 2; // 方框高度為整個畫布高度的 1/2
  const boxX = (width - boxWidth) / 2; // 方框水平置中，讓方框中間對準畫布中間
  const boxY = max(10, height * 0.02); // 方框上方靠近畫布上方邊緣

  push(); // 暫存繪圖狀態
  rectMode(CORNER); // 使用左上角座標模式繪製方框
  fill(255, 235, 59, 90); // 設定黃色背景並套用透明度 90
  stroke(255, 193, 7, 220); // 設定較明顯的金黃色邊框增加辨識度
  strokeWeight(3); // 設定方框邊框粗細
  rect(boxX, boxY, boxWidth, boxHeight, 16); // 繪製圓角黃色題目方框

  noStroke(); // 文字不加外框
  fill(30, 30, 30); // 使用深色文字確保在半透明黃底上清晰可讀
  textAlign(CENTER, CENTER); // 文字水平與垂直皆置中對齊
  textSize(constrain(boxWidth * 0.055, 14, 22)); // 依方框寬度計算提示標題字級
  text("數學加法挑戰", boxX + boxWidth / 2, boxY + boxHeight * 0.13); // 繪製標題文字

  textSize(constrain(boxWidth * 0.11, 22, 42)); // 依方框寬度計算數學算式字級
  textStyle(BOLD); // 設定算式為粗體
  text(currentQuestion.prompt, boxX + boxWidth / 2, boxY + boxHeight * 0.30); // 繪製數學加法題目
  textStyle(NORMAL); // 還原一般字重

  optionButtons = []; // 清空並重新計算按鈕感應區座標
  const paddingX = boxWidth * 0.08; // 計算按鈕左右內邊距
  const gapX = boxWidth * 0.06; // 計算左右兩欄按鈕之間的水平間距
  const gapY = boxHeight * 0.05; // 計算上下兩列按鈕之間的垂直間距
  const btnWidth = (boxWidth - paddingX * 2 - gapX) / 2; // 計算單一按鈕寬度
  const btnHeight = boxHeight * 0.19; // 計算單一按鈕高度
  const gridStartY = boxY + boxHeight * 0.44; // 設定按鈕區域的起始 Y 座標
  const labels = ["A", "B", "C", "D"]; // 四個選項的英文字母代號

  for (let i = 0; i < 4; i++) { // 依序繪製四個選項按鈕
    const col = i % 2; // 計算按鈕所在欄位（0 或 1）
    const row = floor(i / 2); // 計算按鈕所在列數（0 或 1）
    const btnX = boxX + paddingX + col * (btnWidth + gapX); // 計算按鈕左上角 X 座標
    const btnY = gridStartY + row * (btnHeight + gapY); // 計算按鈕左上角 Y 座標
    const optionVal = currentQuestion.options[i]; // 取得該按鈕對應的數值選項

    const isHovered = mouseX >= btnX && mouseX <= btnX + btnWidth && mouseY >= btnY && mouseY <= btnY + btnHeight; // 檢查滑鼠是否懸停於按鈕內

    if (currentQuestion.selectedOption !== null) { // 學習者已點選答案後的顯示狀態
      if (optionVal === currentQuestion.answer) { // 正確答案按鈕顯示綠色
        fill(76, 175, 80, 235); // 綠色填充
      } else if (optionVal === currentQuestion.selectedOption) { // 點錯的選項按鈕顯示紅色
        fill(244, 67, 54, 235); // 紅色填充
      } else { // 其餘未選按鈕顯示半透明白底
        fill(255, 255, 255, 190); // 半透明白色填充
      } // 結束作答後顏色判斷
    } else if (isHovered) { // 尚未作答且滑鼠懸停時高亮顯示
      fill(255, 249, 196, 245); // 淺亮黃色懸停回饋
    } else { // 尚未作答的一般按鈕樣式
      fill(255, 255, 255, 225); // 潔白微透明按鈕底色
    } // 結束按鈕背景色判斷

    stroke(80, 70, 20, 180); // 設定按鈕外框顏色
    strokeWeight(2); // 設定按鈕外框粗細
    rect(btnX, btnY, btnWidth, btnHeight, 10); // 繪製圓角選項按鈕

    noStroke(); // 按鈕文字不加外框
    fill(currentQuestion.selectedOption !== null && (optionVal === currentQuestion.answer || optionVal === currentQuestion.selectedOption) ? 255 : 25); // 已作答的紅綠按鈕使用白字，其餘使用深色字
    textSize(constrain(btnHeight * 0.42, 14, 26)); // 依按鈕高度計算選項文字大小
    text(`${labels[i]}. ${optionVal}`, btnX + btnWidth / 2, btnY + btnHeight / 2); // 繪製選項代號與數字

    optionButtons.push({ // 記錄按鈕資訊
      x: btnX, // 按鈕左上角 X
      y: btnY, // 按鈕左上角 Y
      w: btnWidth, // 按鈕寬度
      h: btnHeight, // 按鈕高度
      value: optionVal // 按鈕選項數值
    }); // 結束按鈕資訊存入
  } // 結束四個按鈕繪製迴圈

  if (currentQuestion.selectedOption !== null) { // 判斷是否已作答
    noStroke(); // 文字不加外框
    fill(currentQuestion.isCorrect ? "#1B5E20" : "#B71C1C"); // 答對顯示深綠色、答錯顯示深紅色
    textSize(constrain(boxWidth * 0.055, 14, 22)); // 設定回饋文字大小
    textStyle(BOLD); // 使用粗體強調結果
    const resultMsg = currentQuestion.isCorrect ? "答對了！太棒了！" : `答錯囉！正確答案是 ${currentQuestion.answer}`; // 組合回饋訊息
    text(resultMsg, boxX + boxWidth / 2, boxY + boxHeight * 0.92); // 在方框底部中央繪製回饋文字
    textStyle(NORMAL); // 還原一般字重
  } // 結束作答回饋文字判斷

  pop(); // 還原繪圖狀態
} // 結束數學題目方框繪製函式

function draw() { // 每個畫面更新一次背景與角色
  background("#87CEEB"); // 預設底色避免圖片載入前空白

  // 計算單張背景圖片依畫布高度等比例縮放後的寬度（確保至少與畫布同寬以完整覆蓋畫面）
  const bgAspect = bgImage && bgImage.height > 0 ? bgImage.width / bgImage.height : 1; // 計算背景圖片寬高比
  const singleBgWidth = max(width, height * bgAspect); // 計算單張背景縮放後的寬度
  const singleBgHeight = height; // 設定單張背景高度為畫布高度

  // 計算三張背景串接後的可捲動範圍
  const minBgOffset = width - singleBgWidth * 2; // 計算背景向左捲動的最大極限
  const maxBgOffset = singleBgWidth; // 計算背景向右捲動的最大極限
  const anchorX = (width * 2) / 3; // 角色一在捲動模式下的基準水平位置

  const movingRight = keyIsDown(RIGHT_ARROW); // 檢查右方向鍵目前是否按住
  const movingLeft = keyIsDown(LEFT_ARROW); // 檢查左方向鍵目前是否按住
  isWalking = movingRight || movingLeft; // 沒有按住左右鍵時切回站立動畫
  const movementStep = constrain(width * 0.004, 2, 8); // 依畫布寬度計算適合不同裝置的移動速度

  // 維持角色高度為畫布高度的 1/3，寬度依原圖寬高比等比例縮放
  const characterScale = (height / 3) / frameHeight; // 計算角色一縮放倍率
  const characterWidth = frameWidth * characterScale; // 計算角色一基本顯示寬度
  const characterHeight = height / 3; // 計算角色一基本顯示高度

  if (movingRight) { // 按住右方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = 1; // 設定角色朝向右方
    if (characterX < anchorX) { // 若角色一在基準點左側則先往右走回基準點
      characterX = min(anchorX, characterX + movementStep); // 更新角色一水平位置
    } else if (bgOffsetX > minBgOffset) { // 背景尚未到達最右邊時背景往左捲動
      bgOffsetX = max(minBgOffset, bgOffsetX - movementStep); // 更新背景水平偏移量
    } else { // 背景已到達最右邊時改由角色一向右移動
      characterX += movementStep; // 讓角色一向右移動
    } // 結束右移條件分支
  } else if (movingLeft) { // 按住左方向鍵
    isWalking = true; // 切換至走路動畫
    facingDirection = -1; // 設定角色朝向左方
    if (characterX > anchorX) { // 若角色一在基準點右側則先往左走回基準點
      characterX = max(anchorX, characterX - movementStep); // 更新角色一水平位置
    } else if (bgOffsetX < maxBgOffset) { // 背景尚未到達最左邊時背景往右捲動
      bgOffsetX = min(maxBgOffset, bgOffsetX + movementStep); // 更新背景水平偏移量
    } else { // 背景已到達最左邊時改由角色一向左移動
      characterX -= movementStep; // 讓角色一向左移動
    } // 結束左移條件分支
  } // 結束方向鍵移動判斷

  // 限制角色一中心避免超出畫布左右邊界
  characterX = constrain(characterX, characterWidth / 2, width - characterWidth / 2); // 限制角色一水平位置在畫布內

  // 繪製三張左右串接的背景圖片（左、中、右）
  if (bgImage) { // 確認背景圖片已載入
    push(); // 暫存繪圖狀態
    imageMode(CORNER); // 背景使用左上角座標對齊無縫串接
    for (let i = -1; i <= 1; i++) { // 迴圈繪製左側（i=-1）、中間（i=0）、右側（i=1）背景
      const drawX = bgOffsetX + i * singleBgWidth; // 計算每張背景的左上角 X 座標
      image(bgImage, drawX, 0, singleBgWidth, singleBgHeight); // 繪製單張背景圖片
    } // 結束三張背景繪製迴圈
    pop(); // 還原繪圖狀態
  } // 結束背景繪製判斷

  // 計算角色二位置（位於最左側背景 i = -1 的正中央，且在角色一左側）
  const leftBgX = bgOffsetX - singleBgWidth; // 取得最左側背景圖的左上角 X 座標
  const char2X = leftBgX + singleBgWidth * 0.5; // 計算最左側背景圖中央的水平座標

  // 判斷角色一是否接近角色二（以角色一與角色二的水平距離小於特定門檻判定）
  const proximityThreshold = max(characterWidth * 1.35, singleBgWidth * 0.18); // 設定接近判定的水平距離門檻
  const isChar1NearChar2 = abs(characterX - char2X) <= proximityThreshold; // 判斷角色一是否靠近角色二

  // 偵測角色一剛靠近角色二時產生新題目；遠離時清除題目與按鈕
  if (isChar1NearChar2 && !wasChar1NearChar2) { // 角色一剛進入角色二接近範圍
    generateMathQuestion(); // 產生一題新的數學加法選擇題
  } else if (!isChar1NearChar2 && wasChar1NearChar2) { // 角色一離開角色二接近範圍
    currentQuestion = null; // 清除目前題目
    optionButtons = []; // 清空按鈕感應區
  } // 結束接近狀態切換判斷
  wasChar1NearChar2 = isChar1NearChar2; // 更新上一幀接近狀態紀錄

  // 選擇角色二目前使用的精靈圖與影格參數
  const char2Sprite = isChar1NearChar2 ? char2ActionSprite : char2StopSprite; // 靠近時切換為 action.png，遠離時恢復為 stop.png
  const char2FrameCount = isChar1NearChar2 ? char2ActionFrameCount : char2StopFrameCount; // 取得角色二目前精靈圖影格總數
  const char2FrameWidth = isChar1NearChar2 ? char2ActionFrameWidth : char2StopFrameWidth; // 取得角色二目前精靈圖單格寬度
  const char2FrameHeight = isChar1NearChar2 ? char2ActionFrameHeight : char2StopFrameHeight; // 取得角色二目前精靈圖單格高度

  // 讓角色二高度與角色一維持相同比例（畫布高度的 1/3）
  const char2Scale = (height / 3) / char2FrameHeight; // 計算角色二等比例縮放倍率
  const char2DrawWidth = char2FrameWidth * char2Scale; // 計算角色二顯示寬度
  const char2DrawHeight = char2FrameHeight * char2Scale; // 計算角色二顯示高度
  const char2Y = height - char2DrawHeight / 2; // 將角色二底部對齊畫布底部

  // 計算角色二循環播放的影格索引與裁切起點
  const char2FrameIndex = floor(frameCount / framesPerStep) % char2FrameCount; // 計算目前循環播放的影格編號
  const char2SourceX = char2FrameIndex * char2FrameWidth; // 計算目前影格在精靈圖中的水平起點

  // 角色一在角色二左邊時，角色二轉向面向左方（-1）；否則面向右方（1）
  const char2FacingDirection = characterX < char2X ? -1 : 1; // 依角色一相對於角色二的左右位置決定轉向

  // 繪製角色二
  if (char2Sprite) { // 確認角色二精靈圖已載入
    push(); // 暫存角色二繪圖狀態
    translate(char2X, char2Y); // 將原點移至角色二中心
    scale(char2FacingDirection, 1); // 依朝向決定是否水平翻轉角色二
    image(char2Sprite, 0, 0, char2DrawWidth, char2DrawHeight, char2SourceX, 0, char2FrameWidth, char2FrameHeight); // 裁切並繪製角色二目前影格
    pop(); // 還原角色二繪圖狀態
  } // 結束角色二繪製判斷

  if (isCasting && frameCount - magicStartFrame >= magicFrameCount * framesPerStep) { // 檢查施法動畫是否已完整播放一次
    isCasting = false; // 結束施法動畫並恢復一般角色動作
    activeEffects.push({ // 在角色前方建立朝施法方向飛行的魔法特效
      x: constrain(characterX + magicDirection * (characterWidth * 0.45), 10, width - 10), // 確保初始 X 座標落在畫布內避免立即超出邊界
      y: height - characterHeight * 0.58, // 設定特效飛行的垂直高度
      direction: magicDirection // 設定特效飛行方向（1 向右、-1 向左）
    }); // 結束特效物件加入
  } // 結束施法動畫完成判斷

  const activeSprite = isCasting ? magicSprite : isWalking ? walkSprite : characterSprite; // 根據角色狀態選擇施法、走路或站立精靈圖
  const activeFrameCount = isCasting ? magicFrameCount : isWalking ? walkFrameCount : frameCountInSprite; // 取得目前精靈圖的影格總數
  const activeFrameWidth = isCasting ? magicFrameWidth : isWalking ? walkFrameWidth : frameWidth; // 取得目前精靈圖每格的寬度
  const activeFrameHeight = isCasting ? magicFrameHeight : isWalking ? walkFrameHeight : frameHeight; // 取得目前精靈圖每格的高度
  const elapsedMagicFrames = frameCount - magicStartFrame; // 計算施法動畫已播放的畫面數
  const frameIndex = isCasting ? floor(elapsedMagicFrames / framesPerStep) : floor(frameCount / framesPerStep) % activeFrameCount; // 計算目前要顯示的精靈影格
  const sourceX = frameIndex * activeFrameWidth; // 計算目前影格在精靈圖中的水平起點
  const activeWidth = activeFrameWidth * characterScale; // 計算目前角色影格的顯示寬度
  const activeHeight = activeFrameHeight * characterScale; // 計算目前角色影格的顯示高度
  const characterY = height - activeHeight / 2; // 將目前角色影格底部對齊畫布底部

  push(); // 暫存目前的繪圖座標轉換狀態
  translate(characterX, characterY); // 將繪圖原點移至角色中心
  scale(isCasting ? magicDirection : facingDirection, 1); // 依施法或角色朝向決定是否水平翻轉
  image(activeSprite, 0, 0, activeWidth, activeHeight, sourceX, 0, activeFrameWidth, activeFrameHeight); // 裁切並繪製目前角色影格
  pop(); // 還原繪圖座標轉換狀態

  const effectScale = characterScale; // 使用角色縮放倍率讓特效適應不同畫布
  const effectWidth = effectFrameWidth * effectScale; // 計算特效影格的顯示寬度
  const effectHeight = effectFrameHeight * effectScale; // 計算特效影格的顯示高度
  const effectSpeed = max(6, width * 0.008); // 依畫布寬度計算特效飛行速度
  for (let effectIndex = activeEffects.length - 1; effectIndex >= 0; effectIndex--) { // 由後往前更新所有飛行中的特效
    const effect = activeEffects[effectIndex]; // 取得目前更新的特效資料
    effect.x += effect.direction * effectSpeed; // 依特效方向更新水平位置
    if (effect.x > width + effectWidth / 2 || effect.x < -effectWidth / 2) { // 判斷特效是否已完全離開畫布左右邊緣
      activeEffects.splice(effectIndex, 1); // 移除已飛出畫布的特效
      continue; // 略過已移除特效的繪製
    } // 結束特效邊界判斷
    const effectFrameIndex = floor(frameCount / framesPerStep) % effectFrameCount; // 計算特效目前播放的影格
    push(); // 暫存目前的繪圖座標轉換狀態
    translate(effect.x, effect.y); // 將繪圖原點移至特效中心
    scale(effect.direction, 1); // 依飛行方向翻轉特效影格
    if (magicEffectSprite && magicEffectSprite.width > 0) { // 若魔法特效圖片已成功載入則繪製精靈圖影格
      image(magicEffectSprite, 0, 0, effectWidth, effectHeight, effectFrameIndex * effectFrameWidth, 0, effectFrameWidth, effectFrameHeight); // 裁切並繪製目前特效影格
    } // 結束特效圖片繪製判斷
    pop(); // 還原繪圖座標轉換狀態
  } // 結束飛行中特效更新迴圈

  // 若角色一正在接近角色二，繪製畫布上方中央的黃色數學題目方框
  if (isChar1NearChar2 && currentQuestion) { // 檢查是否需顯示測驗方框
    drawQuizBox(); // 繪製數學加法選擇題方框與按鈕
  } // 結束測驗方框繪製判斷

  // 檢查是否正在播放 3 秒答對煙火或答錯閃電特效
  if (feedbackType !== null) { // 若目前有啟動中的回饋特效
    if (millis() < feedbackEndTime) { // 尚未超過 3 秒結束時間
      if (feedbackType === "fireworks") { // 若為答對煙火特效
        drawFireworksEffect(); // 繪製煙火特效
      } else if (feedbackType === "lightning") { // 若為答錯閃電特效
        drawLightningEffect(); // 繪製閃電特效
      } // 結束特效類型分支
    } else { // 已滿 3 秒結束時間
      feedbackType = null; // 清除回饋特效狀態
      fireworkParticles = []; // 清空剩餘煙火粒子
    } // 結束 3 秒計時判斷
  } // 結束回饋特效更新判斷
} // 結束繪圖函式

function mousePressed() { // 偵測滑鼠點擊事件以處理選擇題選項按鈕作答
  if (!currentQuestion || optionButtons.length === 0) return; // 若目前沒有顯示題目按鈕則忽略點擊
  if (currentQuestion.selectedOption !== null) return; // 若本題已經作答過則避免重複觸發

  for (const btn of optionButtons) { // 逐一檢查滑鼠點擊座標是否落在某個選項按鈕內
    if (mouseX >= btn.x && mouseX <= btn.x + btn.w && mouseY >= btn.y && mouseY <= btn.y + btn.h) { // 確認點擊命中該按鈕
      currentQuestion.selectedOption = btn.value; // 記錄學習者選擇的答案數值
      currentQuestion.isCorrect = (btn.value === currentQuestion.answer); // 判斷是否與正確答案相符
      if (currentQuestion.isCorrect) { // 學習者答對
        feedbackType = "fireworks"; // 設定啟動煙火特效
        feedbackEndTime = millis() + 3000; // 設定煙火特效持續 3000 毫秒（3 秒）
        fireworkParticles = []; // 清空舊有粒子
        triggerFireworksBurst(width * 0.35, height * 0.25); // 立即在左側施放第一發煙火
        triggerFireworksBurst(width * 0.65, height * 0.22); // 立即在右側施放第二發煙火
        lastFireworkLaunch = millis(); // 記錄本次施放時間
      } else { // 學習者答錯
        feedbackType = "lightning"; // 設定啟動閃電特效
        feedbackEndTime = millis() + 3000; // 設定閃電特效持續 3000 毫秒（3 秒）
      } // 結束答對與答錯特效啟動分支
      break; // 找到點擊的按鈕後跳出迴圈
    } // 結束按鈕點擊命中判斷
  } // 結束按鈕遍歷迴圈
} // 結束滑鼠點擊處理函式

function keyPressed() { // 按下方向鍵時切換角色狀態與朝向
  if (keyCode === RIGHT_ARROW) { // 判斷是否按下右方向鍵
    isWalking = true; // 啟用走路動畫
    facingDirection = 1; // 讓角色面向右方
    return false; // 防止方向鍵捲動網頁
  } // 結束右方向鍵判斷
  if (keyCode === LEFT_ARROW) { // 判斷是否按下左方向鍵
    isWalking = true; // 啟用走路動畫
    facingDirection = -1; // 讓角色面向左方
    return false; // 防止方向鍵捲動網頁
  } // 結束左方向鍵判斷
  if (keyCode === 32) { // 判斷是否按下空白鍵
    if (!spaceIsDown && !isCasting) { // 僅在空白鍵新按下且角色未施法時觸發
      isCasting = true; // 開始播放施法動畫
      magicStartFrame = frameCount; // 記錄施法動畫的起始畫面
      magicDirection = facingDirection; // 鎖定施法當下角色面向
    } // 結束施法啟動判斷
    spaceIsDown = true; // 記錄空白鍵已按住以避免連續觸發
    return false; // 防止空白鍵捲動網頁
  } // 結束空白鍵判斷
} // 結束按鍵事件處理函式

function keyReleased() { // 鍵盤按鍵放開時更新按鍵狀態
  if (keyCode === 32) { // 判斷放開的是否為空白鍵
    spaceIsDown = false; // 允許下次按空白鍵重新施法
  } // 結束空白鍵放開判斷
} // 結束按鍵放開事件處理函式

function windowResized() { // 視窗尺寸改變時重新調整畫布
  resizeCanvas(windowWidth, windowHeight); // 將畫布同步為新的視窗尺寸
  characterX = constrain(characterX, 1, width - 1); // 將角色位置限制在縮放後畫布內
} // 結束視窗縮放處理函式