// ===== 你可以快速改的參數（老師臨時要求很好改）=====
const GAME_W = 960;
const GAME_H = 540;

const NEED_GEMS_TO_WIN = 5;    // 需要收集幾個寶石才可開寶箱（可改）
const TIME_LIMIT_SEC = 60;     // 倒數時間（可改）
const ENEMY_SPEED = 120;       // 怪物速度（可改）

// ===== Scene: Start =====
class StartScene extends Phaser.Scene {
  constructor() { super("Start"); }

  create() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    this.add.text(cx, 120, "期末小遊戲", { fontSize: "44px", color: "#ffffff" }).setOrigin(0.5);
    this.add.text(cx, 190, "收集寶石 → 到寶箱勝利", { fontSize: "22px", color: "#d7d7d7" }).setOrigin(0.5);
    this.add.text(cx, 225, "碰到怪物或時間到 → 失敗", { fontSize: "20px", color: "#d7d7d7" }).setOrigin(0.5);

    this.add.text(cx, 300, "操作：方向鍵移動 / WASD 也可", { fontSize: "18px", color: "#aaaaaa" }).setOrigin(0.5);
    this.add.text(cx, 360, "按 SPACE 開始", { fontSize: "26px", color: "#ffd54a" }).setOrigin(0.5);

    this.input.keyboard.once("keydown-SPACE", () => {
      this.scene.start("Game");
    });
  }
}

// ===== Scene: Game =====
class GameScene extends Phaser.Scene {
  constructor() { super("Game"); }

  create() {
    // 世界邊界（可改成更大地圖）
    this.worldW = 1600;
    this.worldH = 1000;
    this.physics.world.setBounds(0, 0, this.worldW, this.worldH);
    this.cameras.main.setBounds(0, 0, this.worldW, this.worldH);

    // 背景（用色塊格子做出草地感）
    this.drawBackground();

    // 障礙物（石頭）
    this.obstacles = this.physics.add.staticGroup();
    this.spawnRocks(24);

    // 玩家
    this.player = this.add.rectangle(200, 200, 34, 34, 0x4aa3ff);
    this.physics.add.existing(this.player);
    this.player.body.setCollideWorldBounds(true);

    // 讓鏡頭跟著玩家
    this.cameras.main.startFollow(this.player, true, 0.12, 0.12);

    // 寶石群
    this.gems = this.physics.add.group();
    this.spawnGems(NEED_GEMS_TO_WIN + 3); // 多放幾個（比較不會找不到）

    // 寶箱（終點）
    this.chest = this.add.rectangle(this.worldW - 220, this.worldH - 180, 46, 40, 0xffc107);
    this.physics.add.existing(this.chest);
    this.chest.body.setImmovable(true);

    // 怪物（追玩家）
    this.enemy = this.add.rectangle(this.worldW - 350, 200, 34, 34, 0xff4a4a);
    this.physics.add.existing(this.enemy);
    this.enemy.body.setCollideWorldBounds(true);

    // 碰撞
    this.physics.add.collider(this.player, this.obstacles);
    this.physics.add.collider(this.enemy, this.obstacles);

    // 玩家撿寶石
    this.physics.add.overlap(this.player, this.gems, (p, gem) => {
      gem.destroy();
      this.collected++;
      this.updateUI();
    });

    // 玩家碰到怪物：失敗
    this.physics.add.overlap(this.player, this.enemy, () => {
      this.endGame(false, "你被怪物抓到了！");
    });

    // 玩家到寶箱：要先收集夠寶石才算贏
    this.physics.add.overlap(this.player, this.chest, () => {
      if (this.collected >= NEED_GEMS_TO_WIN) {
        this.endGame(true, "你打開寶箱了！");
      } else {
        // 提示：還沒收集夠
        this.toast(`還差 ${NEED_GEMS_TO_WIN - this.collected} 顆寶石！`);
      }
    });

    // 操作
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys("W,A,S,D");

    // UI
    this.collected = 0;
    this.timeLeft = TIME_LIMIT_SEC;

    this.uiBg = this.add.rectangle(0, 0, 360, 52, 0x000000, 0.55).setOrigin(0, 0).setScrollFactor(0);
    this.uiText = this.add.text(14, 12, "", { fontSize: "20px", color: "#ffffff" }).setScrollFactor(0);

    this.toastText = this.add.text(GAME_W / 2, 70, "", {
      fontSize: "22px",
      color: "#ffd54a",
      backgroundColor: "rgba(0,0,0,0.35)",
      padding: { x: 10, y: 6 }
    }).setOrigin(0.5).setScrollFactor(0).setAlpha(0);

    this.updateUI();

    // 倒數計時
    this.timerEvent = this.time.addEvent({
      delay: 1000,
      loop: true,
      callback: () => {
        this.timeLeft--;
        this.updateUI();
        if (this.timeLeft <= 0) {
          this.endGame(false, "時間到！");
        }
      }
    });
  }

  update() {
    // 玩家移動
    const speed = 220;
    let vx = 0, vy = 0;

    const left = this.cursors.left.isDown || this.keys.A.isDown;
    const right = this.cursors.right.isDown || this.keys.D.isDown;
    const up = this.cursors.up.isDown || this.keys.W.isDown;
    const down = this.cursors.down.isDown || this.keys.S.isDown;

    if (left) vx -= speed;
    if (right) vx += speed;
    if (up) vy -= speed;
    if (down) vy += speed;

    // 斜走速度修正
    if (vx !== 0 && vy !== 0) {
      vx *= 0.7071;
      vy *= 0.7071;
    }

    this.player.body.setVelocity(vx, vy);

    // 怪物追蹤玩家（簡單 AI）
    const dx = this.player.x - this.enemy.x;
    const dy = this.player.y - this.enemy.y;
    const len = Math.hypot(dx, dy) || 1;
    this.enemy.body.setVelocity((dx / len) * ENEMY_SPEED, (dy / len) * ENEMY_SPEED);
  }

  // ===== 工具函式 =====
  drawBackground() {
    // 用 40x40 的格子畫草地感
    const g = this.add.graphics();
    const size = 40;
    for (let y = 0; y < this.worldH; y += size) {
      for (let x = 0; x < this.worldW; x += size) {
        const isAlt = ((x / size) + (y / size)) % 2 === 0;
        g.fillStyle(isAlt ? 0x2e7d32 : 0x2b6f2f, 1);
        g.fillRect(x, y, size, size);
      }
    }
    // 一些樹叢色塊
    g.fillStyle(0x1f5e25, 1);
    for (let i = 0; i < 18; i++) {
      const tx = Phaser.Math.Between(80, this.worldW - 80);
      const ty = Phaser.Math.Between(80, this.worldH - 80);
      g.fillCircle(tx, ty, Phaser.Math.Between(14, 26));
    }
  }

  spawnRocks(count) {
    for (let i = 0; i < count; i++) {
      const x = Phaser.Math.Between(120, this.worldW - 120);
      const y = Phaser.Math.Between(120, this.worldH - 120);
      const w = Phaser.Math.Between(40, 90);
      const h = Phaser.Math.Between(30, 70);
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

  updateUI() {
    this.uiText.setText(
      `寶石：${this.collected}/${NEED_GEMS_TO_WIN}   時間：${this.timeLeft}s`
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

    this.scene.start("End", {
      win,
      reason,
      collected: this.collected,
      need: NEED_GEMS_TO_WIN
    });
  }
}

// ===== Scene: End =====
class EndScene extends Phaser.Scene {
  constructor() { super("End"); }

  init(data) {
    this.dataFromGame = data;
  }

  create() {
    const cx = this.cameras.main.centerX;
    const cy = this.cameras.main.centerY;

    const { win, reason, collected, need } = this.dataFromGame;

    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0, 0);

    this.add.text(cx, 150, win ? "勝利！" : "失敗！", {
      fontSize: "56px",
      color: win ? "#7CFC00" : "#ff4a4a"
    }).setOrigin(0.5);

    this.add.text(cx, 220, reason, { fontSize: "22px", color: "#ffffff" }).setOrigin(0.5);
    this.add.text(cx, 260, `寶石：${collected}/${need}`, { fontSize: "20px", color: "#d7d7d7" }).setOrigin(0.5);

    this.add.text(cx, 340, "按 R 重新開始", { fontSize: "26px", color: "#ffd54a" }).setOrigin(0.5);
    this.add.text(cx, 380, "按 SPACE 回到開始畫面", { fontSize: "20px", color: "#aaaaaa" }).setOrigin(0.5);

    this.input.keyboard.once("keydown-R", () => this.scene.start("Game"));
    this.input.keyboard.once("keydown-SPACE", () => this.scene.start("Start"));
  }
}

// ===== Phaser config =====
const config = {
  type: Phaser.AUTO,
  width: GAME_W,
  height: GAME_H,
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
