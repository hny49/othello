//変数ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー
let gameScene = 0; // ゲームシーン（0:スタート画面, 0.5:名前入力画面　1:PC対戦, 2:2人対戦）
let playerName = ""; // 入力されたプレイヤー名
let playerName1 = "";
let playerName2 = "";
let playerNameInput = null; // 入力ボックス
let playerNameInput2 = null;
let logo, bgImg, tako1, tako2, tako3, mark; //画像読み込み
let board = []; // 盤面（８×８）
let player; // 今のターン（1:黒, 2:白）
let size = 60; // 1マスのサイズ
let offsetX = 300; // 盤面の左端X座標
let offsetY = 60; // 盤面の上端Y座標
let turnAnims = []; // 石がひっくり返る時の配列
let turnCount = 0; // 現在のターン数
let takoBusy = false; // タコが出現中かどうか
let takoX = -500; // タコのX座標
let takoState = 0; // タコの状態（0:非表示, 1:登場, 2:息, 3:退場）
let takoFrame = 1; // タコのアニメーション用のフレーム
let takoTimer = 0; // タコのタイマー
let showMark = false; // マークを表示するか
let breatheFrag = false; // 石のランダムひっくり返し処理がおわったか
let numB = 0; // 黒の石の数
let numW = 0; // 白の石の数
let numC = 0; // 空いてて置ける場所の数
let pass = 0; // パスされた回数（2回でゲーム終了）
let takoTriggeredTurns = []; // タコが出現済みのターンの記録
let aiThinking = false; // AI考え中
let aiLastThinkTime = 0; // AIが考え始めた時間
let resultSent = false; //結果送る
let lastWinner = ""; //前回の記録
let lastDate = ""; //日時
let takoTurns = [14, 26, 35]; //タコ出てくるターン

let prevShowMark = false; //マーク出てくるときの音制御

//BGM
let bgm;
let takoBgm;
let putiBgm;
let buttonBgm;
let alert;

//画像読み込みーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function preload() {
  logo = loadImage("logo4.png");
  bgImg = loadImage("bgImg.png");
  mark = loadImage("mark2.png");
  tako1 = loadImage("tako11.png");
  tako2 = loadImage("tako22.png");
  tako3 = loadImage("tako333.png");

  bgm = loadSound("aquarium.mp3");
  pyuu = loadSound("pyuu.mp3");
  putiBgm = loadSound("puti.mp3");
  buttonBgm = loadSound("button.mp3");
  alert = loadSound("alert.mp3");
}

//スタートした時ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function setup() {
  createCanvas(800, 600);
  resetBoard();
}

//ゲーム中ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function draw() {
  background(255);
  image(bgImg, 0, 0, 1600, 1200);

  if (gameScene === 0) {
    startScene();
  } else if (gameScene === 0.5) {
    nameInputScene();
  } else {
    drawBoard();
    drawUI();

    if (turnCount === 0 && gameScene === 1) {
      textSize(48);
      fill(255, 180);
      text("あなたの番です", 380, 150);
    }

    if (
      takoTurns.includes(turnCount) &&
      !takoTriggeredTurns.includes(turnCount) &&
      takoState === 0
    ) {
      takoState = 1;
      takoBusy = true;
      takoTimer = millis();
      takoTriggeredTurns.push(turnCount);
    }

    if (takoState !== 0) {
      drawTakoAnimation();
    }

    //AIの番
    if (gameScene === 1 && player === 2 && !takoBusy && pass < 2) {
      aiThink();
    }

    if (showMark) {
      image(mark, 530, 300, 640, 520);
    }
  }
}

//名前入力ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function nameInputScene() {
  textAlign(CENTER, CENTER);
  fill(0);
  textSize(28);

  if (gameMode === 1) {
    text("プレイヤー名を入力してください", width / 2, 200);

    if (!playerNameInput) {
      playerNameInput = createInput("");
      playerNameInput.position(width / 2 - 230, 260);
      playerNameInput.size(450, 50);
      playerNameInput.style("font-size", "24px");
    }
  } else {
    text("プレイヤー1（黒）", width / 2, 180);
    text("プレイヤー2（白）", width / 2, 300);

    if (!playerNameInput) {
      playerNameInput = createInput("");
      playerNameInput.position(width / 2 - 230, 210);
      playerNameInput.size(450, 40);
      playerNameInput.style("font-size", "24px");
    }

    if (!playerNameInput2) {
      playerNameInput2 = createInput("");
      playerNameInput2.position(width / 2 - 230, 330);
      playerNameInput2.size(450, 40);
      playerNameInput2.style("font-size", "24px");
    }
  }

  // スタートボタン
  fill(50, 150, 255);
  rect(width / 2 - 60, 400, 120, 50, 10);
  fill(255);
  text("スタート", width / 2, 425);
}

//マウス操作ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー
function mousePressed() {
  if (!bgm.isPlaying()) {
    bgm.loop();
    bgm.setVolume(0.3);
  }

  if (takoBusy) return;

  // ===== スタート画面 =====
  if (gameScene === 0) {
    if (mouseX > 150 && mouseX < 350 && mouseY > 450 && mouseY < 520) {
      gameScene = 0.5;
      gameMode = 1;
      buttonBgm.play();
      buttonBgm.setVolume(0.6);
    }

    if (mouseX > 450 && mouseX < 650 && mouseY > 450 && mouseY < 520) {
      gameScene = 0.5;
      gameMode = 2;
      buttonBgm.play();
      buttonBgm.setVolume(0.6);
    }
  }

  // ===== 名前入力画面 =====
  else if (gameScene === 0.5) {
    if (
      mouseX > width / 2 - 60 &&
      mouseX < width / 2 + 60 &&
      mouseY > 400 &&
      mouseY < 450
    ) {
      if (gameMode === 1) {
        playerName = playerNameInput.value().trim();
        if (playerName === "") playerName = "あなた";
      } else if (gameMode === 2) {
        playerName1 = playerNameInput.value().trim();
        playerName2 = playerNameInput2.value().trim();

        if (playerName1 === "") playerName1 = "プレイヤー1";
        if (playerName2 === "") playerName2 = "プレイヤー2";
      }

      if (playerNameInput) {
        playerNameInput.remove();
        playerNameInput = null;
      }

      if (playerNameInput2) {
        playerNameInput2.remove();
        playerNameInput2 = null;
      }

      buttonBgm.play();
      buttonBgm.setVolume(0.6);

      resetBoard();
      gameScene = gameMode;
    }
  }

  // ===== ゲーム中 =====
  else {
    // 中断ボタン（ここに入れるのが正解）
    if (mouseX > 650 && mouseX < 770 && mouseY > 20 && mouseY < 60) {
      gameScene = 0;
      resetBoard();
      buttonBgm.play();
      return;
    }

    // 最初からボタン
    if (
      pass >= 2 &&
      mouseX > width / 2 - 60 &&
      mouseX < width / 2 + 60 &&
      mouseY > height / 2 + 70 &&
      mouseY < height / 2 + 110
    ) {
      gameScene = 0;
      buttonBgm.play();
      return;
    }

    putStone();
    putiBgm.play();
  }
}

//ボードを描くーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function drawBoard() {
  // 盤面の背景を描く
  fill(0, 120, 0); // 緑色
  strokeWeight(1); //線の太さを1にする
  stroke(0); //線の色を黒にする
  rect(offsetX, offsetY, size * 8, size * 8); //盤面の緑の四角を描く

  for (let i = 1; i < 8; i++) {
    //縦線,横線を引く
    line(offsetX + i * size, offsetY, offsetX + i * size, offsetY + size * 8); //縦線・横線を引く
    line(offsetX, offsetY + i * size, offsetX + size * 8, offsetY + i * size); //縦線を1本描く
  }

  // 星（目印）を描く
  strokeWeight(10);
  point(offsetX + size * 2, offsetY + size * 2);
  point(offsetX + size * 6, offsetY + size * 2);
  point(offsetX + size * 2, offsetY + size * 6);
  point(offsetX + size * 6, offsetY + size * 6);

  // おけるとこ光る
  noStroke();
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (canPut(x, y, player)) {
        fill(0, 200, 0, 100);
        rect(offsetX + x * size, offsetY + y * size, size, size);
      }
    }
  }

  //石が回るアニメーション
  for (let y = 0; y < 8; y++) {
    //縦のマス調べる
    for (let x = 0; x < 8; x++) {
      //横のマスを調べる
      let anim = turnAnims.find((a) => a[0] === x && a[1] === y);
      //アニメーション対象のマスがあるか調べる
      if (anim) {
        //あったら
        let t = millis() - anim[4]; //アニメーションが始まってから何ミリ秒たったか
        let duration = 300; //アニメーションの長さは 300ミリ秒
        let scaleY = 1; //石の高さを変える変数（最初は1）
        let colorType = anim[2]; //アニメーションが始まる前の色
        //anim[x座標,y座標,もとの色(colorType),新しい色,アニメ開始時間(millis)]

        if (t < duration * 0.5) {
          //前半（150ミリ秒以内）なら
          scaleY = 1 - t / (duration * 0.5); //高さをだんだん小さくする
        } else if (t < duration) {
          //後半（150〜300ミリ秒）なら
          scaleY = (t - duration * 0.5) / (duration * 0.5); //元の高さに戻す
          colorType = anim[3]; //裏返したあとの色に切り替える
        } else {
          //アニメが終わってたら
          scaleY = 1; //元の大きさに戻す
          colorType = anim[3]; //裏返ったあとの色にする
        }

        drawDisc(x, y, colorType, scaleY); //アニメーションで石描く
      } else if (board[y][x] === 1 || board[y][x] === 2) {
        //石が置かれてるなら
        drawDisc(x, y, board[y][x], 1.0); //普通の大きさ,色で石を描く
      }
    }
  }

  turnAnims = turnAnims.filter((anim) => millis() - anim[4] < 300);
  //アニメが300ミリ秒より前に終わったやつは削除
}

//石を描くーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function drawDisc(x, y, colorType, scaleY) {
  stroke(0); // 線の色は黒
  strokeWeight(1); // 線の太さ
  push();
  translate(offsetX + x * size + size / 2, offsetY + y * size + size / 2);
  //描画する位置をそのマスの中心に移動
  scale(1, scaleY); //縦方向だけ伸び縮み
  fill(colorType === 1 ? 0 : 255);
  ellipse(0, 0, size * 0.8, size * 0.8); //円を書く
  pop(); //push()で保存した設定に戻す
}

//スタート画面ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function startScene() {
  imageMode(CENTER);
  image(logo, width / 2, 220, 834, 450);

  stroke(0);
  strokeWeight(3);
  fill(255);
  rect(160, 460, 200, 70, 10);
  noStroke();
  fill(0);
  textSize(30);
  textAlign(CENTER, CENTER);
  text("PCと対戦", 260, 495);

  stroke(0);
  strokeWeight(3);
  fill(255);
  rect(450, 460, 200, 70, 10);
  noStroke();
  fill(0);
  text("2人で対戦", 550, 495);
}

//UIを描くーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function drawUI() {
  textSize(23);

  //プレイヤー表示
  if (gameScene === 1) {
    text(`プレイヤー: ${playerName}`, 300, 20);
  } else {
    text(`${playerName1} vs ${playerName2}`, 300, 20);
  }

  fill(255);
  noStroke();
  rect(20, 20, 200, 60, 10);

  fill(0);
  textSize(26);
  textAlign(LEFT, TOP);

  // ターン表示
  let turnText = "";

  if (gameScene === 1) {
    turnText = player === 1 ? `${playerName}の番です` : "PCの番です";
  } else {
    turnText =
      player === 1 ? `${playerName1}の番です` : `${playerName2}の番です`;
  }

  text(turnText, 30, 30);

  countStones();

  //中断ボタン
  fill(200, 80, 80);
  rect(700, 10, 80, 40, 10);
  fill(255);
  textSize(18);
  textAlign(CENTER, CENTER);
  text("中断", 740, 30);

  //石の数
  fill(255);
  noStroke();
  rect(20, 90, 180, 40, 10);
  fill(0);
  textSize(20);
  textAlign(LEFT, TOP);
  text(`黒: ${numB}   白: ${numW}`, 30, 100);

  //前回の記録
  if (lastWinner) {
    textSize(16);

    let displayText = `《前回の記録》
    ${lastPlayer1 || ""} vs ${lastPlayer2 || ""}
    勝者：${lastWinner}
    (${lastDate || ""})`;

    text(displayText, 30, 140);
  }

  //結果表示
  if (pass >= 2) {
    stroke(0);
    strokeWeight(2);
    fill(255, 255, 255, 240);
    rect(width / 2 - 150, height / 2 - 60, 300, 120, 20);

    fill(0);
    textAlign(CENTER, CENTER);
    noStroke();
    textSize(40);

    let resultText = "";

    if (numB > numW) {
      resultText =
        gameScene === 1 ? `${playerName}の勝ち！` : `${playerName1}の勝ち！`;
    } else if (numW > numB) {
      resultText = gameScene === 1 ? "PCの勝ち！" : `${playerName2}の勝ち！`;
    } else {
      resultText = "引き分け";
    }

    text(resultText, width / 2, height / 2);

    // 最初からボタン
    stroke(0);
    strokeWeight(2);
    fill(200);
    rect(width / 2 - 60, height / 2 + 70, 120, 40, 10);

    fill(0);
    noStroke();
    textSize(20);
    text("最初から", width / 2, height / 2 + 90);
  }

  //DB保存
  if (pass >= 2 && !resultSent) {
    if (numB > numW) {
      if (gameScene === 1) {
        saveResult(playerName, playerName, "PC");
      } else {
        saveResult(playerName1, playerName1, playerName2);
      }
    } else if (numW > numB) {
      if (gameScene === 1) {
        saveResult("PC", playerName, "PC");
      } else {
        saveResult(playerName2, playerName1, playerName2);
      }
    } else {
      if (gameScene === 1) {
        saveResult("引き分け", playerName, "PC");
      } else {
        saveResult("引き分け", playerName1, playerName2);
      }
    }

    resultSent = true;
  }
}

//ボードリセットーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function resetBoard() {
  board = []; // boardを空にする
  for (let i = 0; i < 8; i++) {
    board.push(Array(8).fill(0)); // 8個の0を入れた配列をboardに追加
  }
  // 初期の石
  board[3][3] = 2; // 白 (2)
  board[3][4] = 1; // 黒 (1)
  board[4][3] = 1; // 黒 (1)
  board[4][4] = 2; // 白 (2)

  player = 1; // 黒のターンで初期化
  turnAnims = []; //リストを空にする
  pass = 0; // パス回数リセット
  turnCount = 0; //ターン回数リセット
  takoTriggeredTurns = [];
  resultSent = false;

  loadJSON("get_last_result.php", (data) => {
    lastWinner = data.winner;
    lastDate = data.date;
    lastPlayer1 = data.player1;
    lastPlayer2 = data.player2;
  });
}
//石を置くーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function putStone() {
  let mx = Math.floor((mouseX - offsetX) / size); //左から何マス目
  let my = Math.floor((mouseY - offsetY) / size); //上から何マス目

  if (mx < 0 || mx > 7 || my < 0 || my > 7) return;
  if (board[my][mx] !== 0) return; // もう石がある場所には置けないようにする

  let turnedOver = false; //ひっくり返したか
  for (let dy = -1; dy <= 1; dy++) {
    //上から下まで
    for (let dx = -1; dx <= 1; dx++) {
      //左から右まで
      if (dx === 0 && dy === 0) continue; //自分はスキップ
      if (canTurnOver(mx, my, dx, dy, 1)) {
        //canTurnOverを使ってひっくり返せるものを探す
        turnedOver = true;
      }
    }
  }

  //石を置くとこ
  if (turnedOver) {
    //どこかの方向でひっくり返せたら
    board[my][mx] = player; //石を置く
    turnCount++; //ターン回数増やす
    player = 3 - player; //手番を交代
    pass = 0; // 石を置ったらパスはリセット
  } else {
    // それ以外は何もしない
    return;
  }
  // パス処理
  if (passFlag(player)) {
    //手番を交代した後のプレイヤーに打てるとこがないかをチェック
    pass++; //打てるとこがなければパスを1増やす
    player = 3 - player; //交代
    if (passFlag(player)) {
      //相手も打てるとこがなければ
      pass++; // 2回連続パスでゲーム終了
    }
  } else {
    //打てるとこがあったらパスカウントをリセットして続行
    pass = 0;
  }
}

//裏返せるとわかったら石をひっくり返すーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function canTurnOver(setx, sety, dx, dy, n) {
  //↓
  //(クリックされたマスX,クリックされたマスy,チェックする方向X,チェックする方向y,再帰の深さの初期値(1))
  let tx = setx + dx * n; //今見てる先のマスの位置
  let ty = sety + dy * n; //

  if (tx < 0 || tx > 7 || ty < 0 || ty > 7) return false; //マスの外に出たらfalse
  if (board[ty][tx] === 0) return false; //見てるマスが空白ならfalse
  if (n === 1 && board[ty][tx] === player) return false; //すぐ隣が自分の石だったらfalse
  if (n > 1 && board[ty][tx] === player) {
    // 2個以上先で自分の石が見つかったらtrue
    return true; //
  }

  if (canTurnOver(setx, sety, dx, dy, n + 1)) {
    let turnX = setx + dx * n; //ひっくり返すマスの位置
    let turnY = sety + dy * n; //ひっくり返すマスの位置
    let oldColor = board[turnY][turnX]; //ひっくり返す前の色
    board[turnY][turnX] = player; //今のターンの色に変更

    turnAnims.push([turnX, turnY, oldColor, player, millis()]);
    //anim[x座標,y座標,もとの色,新しい色,アニメ開始時間(millis)]
    return true; //ひっくり返せたらtrueを返す
  }

  return false; //最後まで見てひっくり返せないときはfalse
}

//パスだったらtrueーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function passFlag(player) {
  //(ターン)
  for (let y = 0; y < 8; y++) {
    //
    for (let x = 0; x < 8; x++) {
      //
      if (board[y][x] === 0) {
        //空きマスを見る
        if (canPutHere(x, y, player)) return false;
      }
    }
  }
  return true;
}

//置ける場所があったらtrueーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function canPutHere(x, y, player) {
  //(クリックされたマスX,クリックされたマスy,ターン)
  if (board[y][x] !== 0) return false; //既に石があったらfalse
  for (let dy = -1; dy <= 1; dy++) {
    //
    for (let dx = -1; dx <= 1; dx++) {
      //
      if (dx === 0 && dy === 0) continue; //
      if (canTurnInDirection(x, y, dx, dy, 1, player)) return true; //ひとつでもひっくり返せる方向があればtrue
    }
  }
  return false; //すべての方向で無理ならfalse
}

//その方向で裏返せたらtrueーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function canTurnInDirection(setx, sety, dx, dy, n, player) {
  //↓
  //(クリックされたマスX,クリックされたマスy,チェックする方向X,チェックする方向y,再帰の深さの初期値(1),ターン)
  let tx = setx + dx * n; //チェック対象マスの座標を計算
  let ty = sety + dy * n; //

  if (tx < 0 || tx > 7 || ty < 0 || ty > 7) return false;
  if (board[ty][tx] === 0) return false; //盤外や空きマスはfalse
  if (n === 1 && board[ty][tx] === player) return false; //最初の1マスが自分の石ならfalse
  if (n > 1 && board[ty][tx] === player) {
    return true; //
  }

  return canTurnInDirection(setx, sety, dx, dy, n + 1, player); //再帰
}

//タコアニメーションーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function drawTakoAnimation() {
  if (takoState === 1) {
    // 登場
    showMark = true;
    takoX += 5;
    image(tako1, takoX, 370, 500, 406);
    if (takoX >= 160) {
      takoX = 160;
      takoState = 2;
      takoTimer = millis();
    }
  } else if (takoState === 2) {
    // 息
    let breathe = millis() - takoTimer;
    showMark = false;
    if (breathe < 1000) {
      //1秒経過
      image(tako1, takoX, 370, 500, 406);
    } else if (breathe < 2000) {
      //2秒経過
      image(tako2, takoX, 370, 500, 406);
    } else if (breathe < 3000) {
      //3秒経過
      image(tako3, takoX, 370, 500, 406);
      if (!breatheFrag) {
        pyuu.play();
        pyuu.setVolume(0.5);
        turnRandomStones();
        breatheFrag = true;
      }
    } else {
      //3秒経過〜
      takoFrame = 1;
      takoState = 3;
    }
  } else if (takoState === 3) {
    // 退場
    image(tako1, takoX, 370, 500, 406);
    takoX -= 5;
    if (takoX < -500) {
      takoState = 0;
      takoBusy = false;
      breatheFrag = false;
    }
  }
  if (showMark && !prevShowMark) {
    alert.play();
    alert.setVolume(0.6);
  }

  prevShowMark = showMark;
}

//ランダムで石を選ぶーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function turnRandomStones() {
  let turnList = [];
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] === 1 || board[y][x] === 2) {
        //石あったら
        turnList.push({ x, y }); //リスト入れる
      }
    }
  }

  if (turnList.length === 0) return;
  shuffle(turnList, true);
  let turnNum = floor(random(1, 4));
  for (let i = 0; i < turnNum && i < turnList.length; i++) {
    let { x, y } = turnList[i];
    let oldColor = board[y][x];
    let newColor = oldColor === 1 ? 2 : 1;
    board[y][x] = newColor;
    turnAnims.push([x, y, oldColor, newColor, millis()]);
  }
}

//UIのために石を数えるーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function countStones() {
  numB = 0;
  numW = 0;
  numC = 0;

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (board[y][x] === 1) {
        numB++; //黒の数
      } else if (board[y][x] === 2) {
        numW++; ///白の数
      } else if (canPut(x, y)) {
        numC++; //空いてて置ける場所の数
      }
    }
  }
}

//空いてて置ける場所かーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function canPut(x, y) {
  if (board[y][x] !== 0) return false; //石があったらfalse
  for (let dy = -1; dy <= 1; dy++) {
    //周り調べる
    for (let dx = -1; dx <= 1; dx++) {
      //周り調べる
      if (dx === 0 && dy === 0) continue; // 自分は無視
      if (canTurnOverCheck(x, y, dx, dy, 1)) return true; //空いてて置ける場所があればtrue
    }
  }
  return false; //どの方向でもひっくり返せなかったら false
}

//canTurnOverのひっくり返さないばんーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function canTurnOverCheck(setx, sety, dx, dy, n) {
  if (
    setx + dx * n < 0 ||
    setx + dx * n > 7 ||
    sety + dy * n < 0 ||
    sety + dy * n > 7
  )
    return false;
  if (board[sety + dy * n][setx + dx * n] === 0) return false;
  if (n === 1 && board[sety + dy * n][setx + dx * n] === player) return false;
  if (n > 1 && board[sety + dy * n][setx + dx * n] === player) return true;

  return canTurnOverCheck(setx, sety, dx, dy, n + 1);
}

//CPUのターンーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function aiThink() {
  if (!aiThinking) {
    aiThinking = true;
    aiLastThinkTime = millis();
    return;
  }

  if (millis() - aiLastThinkTime < 500) return;
  aiThinking = false;

  let bestMove = null;
  let maxTurn = -1;

  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      if (canPutHere(x, y, 2)) {
        let turnStoneCount = turnStoneNum(x, y, 2);
        if (turnStoneCount > maxTurn) {
          maxTurn = turnStoneCount;
          bestMove = { x, y };
        }
      }
    }
  }

  //CPUが置くーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

  function aiPut(mx, my) {
    let turnedOver = false;
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        if (dx === 0 && dy === 0) continue;
        if (canTurnOver(mx, my, dx, dy, 1)) {
          turnedOver = true;
        }
      }
    }

    if (turnedOver) {
      board[my][mx] = player;
      turnCount++;
      player = 3 - player;
      pass = 0;
    } else {
      return;
    }

    if (passFlag(player)) {
      pass++;
      player = 3 - player;
      if (passFlag(player)) {
        pass++;
      }
    } else {
      pass = 0;
    }
  }

  if (bestMove) {
    aiPut(bestMove.x, bestMove.y);
  }
}

////石何個返せるかの数ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function turnStoneNum(x, y, player) {
  let total = 0;
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      if (dx === 0 && dy === 0) continue;
      total += countTurnStone(x, y, dx, dy, player);
    }
  }
  return total;
}

//石何個返せるかの計算ーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー

function countTurnStone(x, y, dx, dy, player) {
  let tx = x + dx; //1マス進んだとこ
  let ty = y + dy; //1マス進んだとこ
  let count = 0; // ひっくり返せる石の数

  while (tx >= 0 && tx < 8 && ty >= 0 && ty < 8) {
    if (board[ty][tx] === 0) return 0;
    if (board[ty][tx] === player) return count;
    count++;
    tx += dx;
    ty += dy; //挟めるかも知れないので増やし続ける
  }
  return 0; //挟めなかったら0
}

// 勝敗をｐｈｐに送るーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーーー
function saveResult(winner, player1, player2) {
  fetch("save.php", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      winner: winner,
      player1: player1,
      player2: player2,
    }),
  })
    .then((res) => res.json())
    .then((data) => {})
    .catch((err) => console.error("保存エラー:", err));
}
