// ================== 基本設定（響應式） ==================
const GEM_TARGETS = [5, 8, 12, 16, 20];

const BASE_TIME_SEC = 80;
const TIME_DECREASE_PER_LEVEL = 6;

const BASE_ENEMY_SPEED = 60;
const ENEMY_SPEED_INCREASE = 8;
const MAX_ENEMIES = 8;

const POWERUP_SPAWN_EVERY_MS = 9000;
const POWERUP_LIFETIME_MS = 9000;

// ✅ 地圖變大
const WORLD_W = 2400;
const WORLD_H = 1500;

// 操作模式
const CONTROL = {
  KEYBOARD: "keyboard",
  MOUSE: "mouse",
  TOUCH: "touch",
};

// 全域存使用者選擇的模式
let selectedControlMode = CONTROL.KEYBOARD;

// ================== UI 小工具：圓角按鈕 ==================
function makeButton(scene, x, y, w, h, label, onClick) {
  const container = scene.add.container(x, y).setScrollFactor(0);

  const bg = scene.add.graphics();
  const radius = 16;
  const baseColor = 0x222222;
  const hoverColor = 0x3a3a3a;
  const pressColor = 0x555555;

  const draw = (color) => {
    bg.clear();
    bg.fillStyle(color, 1);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, radius);
    bg.lineStyle(2, 0xffffff, 0.25);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, radius);
  };
  draw(baseColor);

  const text = scene.add.text(0, 0, label, {
    fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
    fontSize: "20px",
    fontStyle: "bold",
    color: "#ffffff",
  }).setOrigin(0.5);

  const hit = scene.add.rectangle(0, 0, w, h, 0xffffff, 0.001);
  hit.setInteractive({ useHandCursor: true });

  hit.on("pointerover", () => draw(hoverColor));
  hit.on("pointerout", () => draw(baseColor));
  hit.on("pointerdown", () => draw(pressColor));
  hit.on("pointerup", () => {
    draw(hoverColor);
    onClick?.();
  });

  container.add([bg, text, hit]);
  return container;
}

// ================== UI 小工具：圓形模式按鈕（帶圖示） ==================
function makeModeCircle(scene, x, y, label, iconType, onClick) {
  const container = scene.add.container(x, y).setScrollFactor(0);

  const r = 44;
  const g = scene.add.graphics();

  const base = 0x1f1f1f;
  const hover = 0x333333;
  const active = 0x4a7dff;

  const draw = (color) => {
    g.clear();
    g.fillStyle(color, 1);
    g.fillCircle(0, 0, r);
    g.lineStyle(2, 0xffffff, 0.2);
    g.strokeCircle(0, 0, r);
  };
  draw(base);

  // icon
  const icon = scene.add.graphics();
  icon.lineStyle(4, 0xffffff, 1);

  if (iconType === "wasd") {
    const s = 10;
    icon.strokeRect(-s, -s - 14, 20, 20);
    icon.strokeRect(-s - 22, -s + 8, 20, 20);
    icon.strokeRect(-s, -s + 8, 20, 20);
    icon.strokeRect(-s + 22, -s + 8, 20, 20);
  } else if (iconType === "cursor") {
    icon.beginPath();
    icon.moveTo(-10, -18);
    icon.lineTo(18, -2);
    icon.lineTo(2, 6);
    icon.lineTo(6, 22);
    icon.lineTo(-2, 10);
    icon.lineTo(-12, 14);
    icon.closePath();
    icon.strokePath();
  } else if (iconType === "hand") {
    icon.strokeRoundedRect(-8, -18, 16, 34, 8);
    icon.strokeLineShape(new Phaser.Geom.Line(0, -18, 0, 18));
  }

  const labelText = scene.add.text(0, 60, label, {
    fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
    fontSize: "16px",
    fontStyle: "bold",
    color: "#ffffff",
  }).setOrigin(0.5);

  const hit = scene.add.circle(0, 0, r, 0xffffff, 0.001);
  hit.setInteractive({ useHandCursor: true });

  hit.on("pointerover", () => draw(hover));
  hit.on("pointerout", () => draw(base));
  hit.on("pointerdown", () => draw(active));
  hit.on("pointerup", () => {
    draw(hover);
    onClick?.();
  });

  container.add([g, icon, labelText, hit]);
  return container;
}

// ================== Start Scene ==================
class StartScene extends Phaser.Scene {
  constructor() { super("Start"); }

  create() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    this.add.text(cx, 90, "基礎程式設計 期末小遊戲", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "44px",
      fontStyle: "bold",
      color: "#ffffff",
    }).setOrigin(0.5);

    this.add.text(cx, 150, "先選擇操作方式", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "22px",
      fontStyle: "bold",
      color: "#ffd54a",
    }).setOrigin(0.5);

    makeModeCircle(this, cx - 160, 250, "鍵盤", "wasd", () => {
      selectedControlMode = CONTROL.KEYBOARD;
      this.toast("已選擇：鍵盤");
    });

    makeModeCircle(this, cx, 250, "滑鼠", "cursor", () => {
      selectedControlMode = CONTROL.MOUSE;
      this.toast("已選擇：滑鼠（小方塊游標移動）");
    });

    makeModeCircle(this, cx + 160, 250, "觸控", "hand", () => {
      selectedControlMode = CONTROL.TOUCH;
      this.toast("已選擇：觸控（手機方向控制）");
    });

    makeButton(this, cx, 380, 260, 56, "開始遊戲", () => {
      this.scene.start("Game", { level: 1, mode: selectedControlMode });
    });

    this.add.text(cx, 450, "提示：手機請用「觸控」模式", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "16px",
      color: "#aaaaaa",
    }).setOrigin(0.5);

    this.toastText = this.add.text(cx, 510, "", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "18px",
      fontStyle: "bold",
      color: "#ffffff",
      backgroundColor: "rgba(0,0,0,0.35)",
      padding: { x: 12, y: 8 }
    }).setOrigin(0.5).setAlpha(0);
  }

  toast(msg) {
    this.toastText.setText(msg);
    this.toastText.setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      duration: 800,
      delay: 600
    });
  }
}

// ================== End Scene（滑入動畫不卡） ==================
class EndScene extends Phaser.Scene {
  constructor() { super("End"); }
  init(data) { this.result = data; }

  create() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x000000, 0.65)
      .setOrigin(0, 0).setScrollFactor(0);

    const leftDeco = this.add.rectangle(-120, cy, 220, this.scale.height, 0x1a1a1a, 0.9).setScrollFactor(0);
    const rightDeco = this.add.rectangle(this.scale.width + 120, cy, 220, this.scale.height, 0x1a1a1a, 0.9).setScrollFactor(0);

    this.tweens.add({ targets: leftDeco, x: 0, duration: 350, ease: "Sine.out" });
    this.tweens.add({ targets: rightDeco, x: this.scale.width, duration: 350, ease: "Sine.out" });

    const title = this.result.win ? "過關成功！" : "失敗！";
    const color = this.result.win ? "#7CFC00" : "#ff4a4a";

    this.add.text(cx, 130, title, {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "54px",
      fontStyle: "bold",
      color,
    }).setOrigin(0.5).setScrollFactor(0);

    this.add.text(cx, 205, this.result.reason || "", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "22px",
      color: "#ffffff",
    }).setOrigin(0.5).setScrollFactor(0);

    if (this.result.win && this.result.level < 5) {
      this.add.text(cx, 265, `下一關：第 ${this.result.level + 1} 關`, {
        fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffd54a",
      }).setOrigin(0.5).setScrollFactor(0);

      makeButton(this, cx, 340, 260, 56, "下一關", () => {
        this.scene.start("Game", { level: this.result.level + 1, mode: this.result.mode });
      });

      makeButton(this, cx, 410, 260, 56, "回到開始", () => {
        this.scene.start("Start");
      });

    } else if (this.result.win && this.result.level === 5) {
      this.add.text(cx, 265, "你已通關全部 5 關！", {
        fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffd54a",
      }).setOrigin(0.5).setScrollFactor(0);

      makeButton(this, cx, 350, 260, 56, "回到開始", () => {
        this.scene.start("Start");
      });

    } else {
      makeButton(this, cx, 340, 260, 56, "重試本關", () => {
        this.scene.start("Game", { level: this.result.level, mode: this.result.mode });
      });

      makeButton(this, cx, 410, 260, 56, "回到開始", () => {
        this.scene.start("Start");
      });
    }
  }
}

// ================== Game Scene ==================
class GameScene extends Phaser.Scene {
  constructor() { super("Game"); }

  init(data) {
    this.level = data.level || 1;
    this.mode = data.mode || CONTROL.KEYBOARD;
  }

  create() {
    this.ended = false;

    // 地圖
    this.worldW = WORLD_W;
    this.worldH = WORLD_H;

    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);

    // 難度
    this.gemNeed = GEM_TARGETS[this.level - 1];
    this.timeLeft = Math.max(25, BASE_TIME_SEC - (this.level - 1) * TIME_DECREASE_PER_LEVEL);
    this.enemyBaseSpeed = BASE_ENEMY_SPEED + (this.level - 1) * ENEMY_SPEED_INCREASE;
    this.enemyCount = Math.min(1 + (this.level - 1), 5);

    // 背景 + 障礙
    this.drawBackground();
    this.obstacles = this.physics.add.staticGroup();
    this.spawnRocks(22 + this.level * 5);

    // 玩家
    this.collected = 0;
    this.playerSpeed = 220;
    this.playerSpeedMul = 1;

    this.player = this.add.rectangle(200, 200, 34, 34, 0x4aa3ff);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    this.cameras.main.startFollow(this.player, true, 0.14, 0.14);

    // 寶石
    this.gems = this.physics.add.group();
    this.spawnGems(this.gemNeed + 8 + this.level * 2);

    // ✅ 終點（寶箱）放遠一點
    this.chest = this.add.rectangle(this.worldW - 240, this.worldH - 200, 46, 40, 0xffc107);
    this.physics.add.existing(this.chest);
    this.chest.body.setImmovable(true);

    // ✅ 終點方向箭頭（螢幕座標）
    this.goalArrow = this.createGoalArrow();

    // 敵人
    this.enemies = this.physics.add.group();
    this.enemySpeedMul = 1;
    this.enemiesFrozen = false;
    this.spawnEnemies(this.enemyCount);

    // 道具
    this.powerUps = this.physics.add.group();

    // 碰撞
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.enemies, this.obstacles);

    // 撿寶石
    this.physics.add.overlap(this.player, this.gems, (p, gem) => {
      gem.destroy();
      this.collected++;
      this.updateUI();
    });

    // 碰敵人就輸
    this.physics.add.overlap(this.player, this.enemies, () => {
      this.endGame(false, "你被敵人抓到了！");
    });

    // 到寶箱過關
    this.physics.add.overlap(this.player, this.chest, () => {
      if (this.collected >= this.gemNeed) {
        this.endGame(true, "你打開寶箱了！");
      } else {
        this.toast(`還差 ${this.gemNeed - this.collected} 顆寶石！`);
      }
    });

    // 撿道具
    this.physics.add.overlap(this.player, this.powerUps, (p, item) => {
      item.destroy();
      this.applyRandomPowerUp();
    });

    // 操作
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D");

    // 滑鼠游標小方塊
    this.mouseBox = this.add.rectangle(this.player.x, this.player.y, 14, 14, 0xffffff, 0.9);
    this.mouseBox.setVisible(this.mode === CONTROL.MOUSE);
    this.mouseBox.setDepth(999);

    // 觸控方向盤
    this.touchPad = null;
    if (this.mode === CONTROL.TOUCH) this.createTouchPad();

    // UI
    this.uiBg = this.add.rectangle(0, 0, 640, 54, 0x000000, 0.55).setOrigin(0, 0).setScrollFactor(0);
    this.uiText = this.add.text(14, 12, "", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "20px",
      fontStyle: "bold",
      color: "#ffffff"
    }).setScrollFactor(0);

    // 右上角模式按鈕（點回開始）
    this.modeBtn = makeButton(this, this.scale.width - 120, 28, 220, 44,
      `模式：${this.mode}`, () => this.scene.start("Start")
    );

    // ✅ 左下角署名（半透明、小）
    this.signature = this.add.text(12, this.scale.height - 52,
      "【四動二C  高宇辰  劉恭權 製】\n【指導老師  最帥的孟樺老師】",
      {
        fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
        fontSize: "14px",
        color: "#ffffff",
        backgroundColor: "rgba(0,0,0,0.28)",
        padding: { x: 8, y: 6 }
      }
    ).setScrollFactor(0).setAlpha(0.8);

    this.toastText = this.add.text(this.scale.width / 2, 70, "", {
      fontFamily: '"Microsoft JhengHei","微軟正黑體",sans-serif',
      fontSize: "20px",
      fontStyle: "bold",
      color: "#ffd54a",
      backgroundColor: "rgba(0,0,0,0.35)",
      padding: { x: 10, y: 6 }
    }).setOrigin(0.5).setScrollFactor(0).setAlpha(0);

    this.updateUI();

    // 倒數
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.timeLeft--;
        this.updateUI();
        if (this.timeLeft <= 0) this.endGame(false, "時間到！");
      }
    });

    // 生成道具
    this.powerUpSpawner = this.time.addEvent({
      delay: POWERUP_SPAWN_EVERY_MS,
      loop: true,
      callback: () => this.spawnPowerUp()
    });
  }

  update() {
    if (this.ended) return;

    // ===== 玩家控制 =====
    const speed = this.playerSpeed * this.playerSpeedMul;
    let vx = 0, vy = 0;

    if (this.mode === CONTROL.KEYBOARD) {
      const left = this.cursors.left.isDown || this.keys.A.isDown;
      const right = this.cursors.right.isDown || this.keys.D.isDown;
      const up = this.cursors.up.isDown || this.keys.W.isDown;
      const down = this.cursors.down.isDown || this.keys.S.isDown;

      if (left) vx -= speed;
      if (right) vx += speed;
      if (up) vy -= speed;
      if (down) vy += speed;

    } else if (this.mode === CONTROL.MOUSE) {
      const pointer = this.input.activePointer;
      const worldX = pointer.worldX;
      const worldY = pointer.worldY;

      this.mouseBox.setPosition(worldX, worldY);

      const dx = worldX - this.player.x;
      const dy = worldY - this.player.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 10) {
        vx = (dx / dist) * speed;
        vy = (dy / dist) * speed;
      }

    } else if (this.mode === CONTROL.TOUCH) {
      if (this.touchPad) {
        vx = this.touchPad.vx * speed;
        vy = this.touchPad.vy * speed;
      }
    }

    if (vx !== 0 && vy !== 0) { vx *= 0.7071; vy *= 0.7071; }
    this.player.body.setVelocity(vx, vy);

    // ===== 敵人追蹤 =====
    if (this.enemiesFrozen) {
      this.enemies.children.iterate(e => e.body.setVelocity(0, 0));
    } else {
      this.enemies.children.iterate((enemy) => {
        if (!enemy) return;
        const dx = this.player.x - enemy.x;
        const dy = this.player.y - enemy.y;
        const len = Math.hypot(dx, dy) || 1;
        const spd = this.enemyBaseSpeed * this.enemySpeedMul;
        enemy.body.setVelocity((dx / len) * spd, (dy / len) * spd);
      });
    }

    // ✅ 更新終點方向箭頭
    this.updateGoalArrow();
  }

  // ================== 終點方向箭頭（螢幕邊緣指向終點） ==================
  createGoalArrow() {
    const g = this.add.graphics().setScrollFactor(0).setDepth(1000);
    g.visible = false;
    return g;
  }

  updateGoalArrow() {
    const cam = this.cameras.main;

    // 終點的「螢幕座標」
    const sx = (this.chest.x - cam.worldView.x) * cam.zoom;
    const sy = (this.chest.y - cam.worldView.y) * cam.zoom;

    const w = this.scale.width;
    const h = this.scale.height;
    const margin = 26;

    const inside =
      sx >= 0 && sx <= w &&
      sy >= 0 && sy <= h;

    // 終點在畫面內 → 不顯示箭頭
    if (inside) {
      this.goalArrow.visible = false;
      return;
    }

    // 終點不在畫面內 → 顯示箭頭（貼邊）
    this.goalArrow.visible = true;

    // 以螢幕中心指向終點方向
    const cx = w / 2;
    const cy = h / 2;
    const dx = sx - cx;
    const dy = sy - cy;

    // 與邊界交點（把向量投影到螢幕框內）
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);
    const scale = Math.max(absX / (cx - margin), absY / (cy - margin), 0.0001);

    const ax = cx + dx / scale;
    const ay = cy + dy / scale;

    // 箭頭旋轉角度
    const ang = Math.atan2(dy, dx);

    // 重新畫箭頭（三角形）
    const g = this.goalArrow;
    g.clear();

    const size = 14;
    const tipX = ax;
    const tipY = ay;

    const backX = tipX - Math.cos(ang) * size * 1.6;
    const backY = tipY - Math.sin(ang) * size * 1.6;

    const leftX = backX + Math.cos(ang + Math.PI / 2) * size * 0.9;
    const leftY = backY + Math.sin(ang + Math.PI / 2) * size * 0.9;

    const rightX = backX + Math.cos(ang - Math.PI / 2) * size * 0.9;
    const rightY = backY + Math.sin(ang - Math.PI / 2) * size * 0.9;

    g.fillStyle(0xffd54a, 0.95);
    g.lineStyle(2, 0x000000, 0.25);

    g.beginPath();
    g.moveTo(tipX, tipY);
    g.lineTo(leftX, leftY);
    g.lineTo(rightX, rightY);
    g.closePath();
    g.fillPath();
    g.strokePath();
  }

  // ================== 觸控方向盤 ==================
  createTouchPad() {
    const baseX = 110;
    const baseY = this.scale.height - 110;

    const outer = this.add.circle(baseX, baseY, 62, 0x000000, 0.35).setScrollFactor(0);
    const inner = this.add.circle(baseX, baseY, 26, 0xffffff, 0.4).setScrollFactor(0);

    outer.setInteractive();
    inner.setInteractive();

    this.touchPad = { vx: 0, vy: 0 };

    const updateStick = (pointer) => {
      const dx = pointer.x - baseX;
      const dy = pointer.y - baseY;
      const len = Math.hypot(dx, dy) || 1;
      const max = 46;

      const clamped = Math.min(max, len);
      const nx = dx / len;
      const ny = dy / len;

      inner.x = baseX + nx * clamped;
      inner.y = baseY + ny * clamped;

      this.touchPad.vx = (inner.x - baseX) / max;
      this.touchPad.vy = (inner.y - baseY) / max;
    };

    this.input.on("pointerdown", (p) => {
      const dist = Phaser.Math.Distance.Between(p.x, p.y, baseX, baseY);
      if (dist < 90) updateStick(p);
    });

    this.input.on("pointermove", (p) => {
      if (!p.isDown) return;
      const dist = Phaser.Math.Distance.Between(p.x, p.y, baseX, baseY);
      if (dist < 140) updateStick(p);
    });

    this.input.on("pointerup", () => {
      inner.x = baseX;
      inner.y = baseY;
      this.touchPad.vx = 0;
      this.touchPad.vy = 0;
    });
  }

  // ================== 背景/生成 ==================
  drawBackground() {
    const g = this.add.graphics();
    const size = 40;
    for (let y = 0; y < this.worldH; y += size) {
      for (let x = 0; x < this.worldW; x += size) {
        const isAlt = ((x / size) + (y / size)) % 2 === 0;
        g.fillStyle(isAlt ? 0x2e7d32 : 0x2b6f2f, 1);
        g.fillRect(x, y, size, size);
      }
    }
    g.fillStyle(0x1f5e25, 1);
    for (let i = 0; i < 26; i++) {
      const tx = Phaser.Math.Between(80, this.worldW - 80);
      const ty = Phaser.Math.Between(80, this.worldH - 80);
      g.fillCircle(tx, ty, Phaser.Math.Between(14, 26));
    }
  }

  spawnRocks(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(140, this.worldW - 140);
      const y = Phaser.Math.Between(140, this.worldH - 140);
      const w = Phaser.Math.Between(40, 110);
      const h = Phaser.Math.Between(30, 80);
      const rock = this.add.rectangle(x, y, w, h, 0x607d8b);
      this.obstacles.add(rock);
    }
  }

  spawnGems(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(120, this.worldW - 120);
      const y = Phaser.Math.Between(120, this.worldH - 120);
      const gem = this.add.rectangle(x, y, 20, 20, 0x00e5ff);
      this.physics.add.existing(gem);
      gem.body.setImmovable(true);
      gem.body.setAllowGravity(false);
      this.gems.add(gem);
    }
  }

  spawnEnemies(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(this.worldW - 600, this.worldW - 260);
      const y = Phaser.Math.Between(160, this.worldH - 160);
      const enemy = this.add.rectangle(x, y, 34, 34, 0xff4a4a);
      this.physics.add.existing(enemy);
      enemy.body.setCollideWorldBounds(true);
      this.enemies.add(enemy);
    }
  }

  spawnPowerUp() {
    if (this.ended) return;
    if (this.powerUps.countActive(true) >= 2) return;

    const x = Phaser.Math.Between(140, this.worldW - 140);
    const y = Phaser.Math.Between(140, this.worldH - 140);

    const item = this.add.rectangle(x, y, 22, 22, 0xffffff);
    this.physics.add.existing(item);
    item.body.setImmovable(true);
    item.body.setAllowGravity(false);
    this.powerUps.add(item);

    item._colorEvent = this.time.addEvent({
      delay: 120,
      loop: true,
      callback: () => {
        const c = Phaser.Display.Color.RandomRGB();
        item.fillColor = c.color;
      }
    });

    this.time.delayedCall(POWERUP_LIFETIME_MS, () => {
      if (item && item.active) {
        if (item._colorEvent) item._colorEvent.remove(false);
        item.destroy();
      }
    });
  }

  applyRandomPowerUp() {
    const effects = ["PLAYER_SPEED", "FREEZE_ENEMY", "SPLIT_ENEMY", "ENEMY_SPEED"];
    const pick = Phaser.Utils.Array.GetRandom(effects);

    if (pick === "PLAYER_SPEED") {
      this.toast("道具：玩家加速（5秒）");
      this.playerSpeedMul = 1.3;
      this.time.delayedCall(5000, () => (this.playerSpeedMul = 1));

    } else if (pick === "FREEZE_ENEMY") {
      this.toast("道具：敵人暫停（3秒）");
      this.enemiesFrozen = true;
      this.time.delayedCall(3000, () => (this.enemiesFrozen = false));

    } else if (pick === "SPLIT_ENEMY") {
      this.toast("道具：敵人分裂（+1）");
      if (this.enemies.countActive(true) < MAX_ENEMIES) {
        const anyEnemy = this.enemies.getChildren()[0];
        if (anyEnemy) {
          const nx = Phaser.Math.Clamp(anyEnemy.x + Phaser.Math.Between(-60, 60), 80, this.worldW - 80);
          const ny = Phaser.Math.Clamp(anyEnemy.y + Phaser.Math.Between(-60, 60), 80, this.worldH - 80);
          const enemy = this.add.rectangle(nx, ny, 34, 34, 0xff4a4a);
          this.physics.add.existing(enemy);
          enemy.body.setCollideWorldBounds(true);
          this.enemies.add(enemy);
          this.physics.add.collider(this.enemies, this.obstacles);
        }
      }

    } else if (pick === "ENEMY_SPEED") {
      this.toast("道具：敵人加速（5秒）");
      this.enemySpeedMul = 1.22;
      this.time.delayedCall(5000, () => (this.enemySpeedMul = 1));
    }
  }

  updateUI() {
    this.uiText.setText(
      `第${this.level}關  寶石：${this.collected}/${this.gemNeed}  時間：${this.timeLeft}s  敵人：${this.enemies.countActive(true)}`
    );
  }

  toast(msg) {
    this.toastText.setText(msg);
    this.toastText.setAlpha(1);
    this.tweens.killTweensOf(this.toastText);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      duration: 900,
      delay: 650
    });
  }

  endGame(win, reason) {
    if (this.ended) return;
    this.ended = true;

    if (this.timerEvent) this.timerEvent.remove(false);
    if (this.powerUpSpawner) this.powerUpSpawner.remove(false);

    this.powerUps.getChildren().forEach(p => {
      if (p && p._colorEvent) p._colorEvent.remove(false);
    });

    this.scene.start("End", {
      win,
      reason,
      level: this.level,
      mode: this.mode
    });
  }
}

// ================== Phaser config（響應式） ==================
const config = {
  type: Phaser.AUTO,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 960,
    height: 540
  },
  backgroundColor: "#111111",
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 0 },
      debug: false
    }
  },
  scene: [StartScene, GameScene, EndScene]
};

new Phaser.Game(config);
