export class Start extends Phaser.Scene {
    constructor() {
        super('Start');
        this.score = 0;
        this.health = 200;
        this.maxHealth = 200;
        this.screenShake = 0;
        this.waveNumber = 1;
        this.bossActive = false;
        this.rapidFire = false;
        this.shield = false;
        this.killCount = 0;
        this.lastCleanup = 0;
        this.lastShot = 0;
        this.bossMusicActive = false;
        this.laserActive = false;
        this.laserWarnings = [];
        this.laserBeams = [];
        this.horizontalLaserActive = false;
        this.horizontalLaserWarnings = [];
        this.horizontalLaserBeams = [];
        this.currentTrack = 1;
        this.kamikazeEnemies = null;
        this.tankEnemies = null;
        this.sniperEnemies = null;
        this.stealthEnemies = null;
        this.shielderEnemies = null;
        this.splitterEnemies = null;
        this.minerEnemies = null;
        this.bossesDefeated = 0;
        this.bombActive = false;
        this.bombCircles = [];
        this.rhythmBeatDetector = null;
        this.currentBeat = 0;
        this.rhythmMusic = null;
    }

    preload() {
        this.load.image('background', 'assets/space.png');
        this.load.image('b1', 'assets/b1.png');
        this.load.image('b2', 'assets/b2.png');
        this.load.image('b3', 'assets/b3.png');
        this.load.spritesheet('ship', 'assets/spaceship.png', { frameWidth: 176, frameHeight: 96 });
        this.load.image('enemy', 'assets/enemy.png');
        this.load.image('boss1', 'assets/boss1.png');
        this.load.image('boss2', 'assets/boss2.png');
        this.load.image('boss3', 'assets/boss3.png');
        this.load.image('bullet', 'assets/bullet.png');
        this.load.image('rapidbullet', 'assets/rapidbullet.png');
        this.load.image('enemybullet', 'assets/enemybullet.png');
        this.load.image('powerup', 'assets/powerup.png');
        this.load.image('shield', 'assets/shield.png');
        this.load.image('health', 'assets/health.png');
        this.load.image('explosion', 'assets/explosion.png');
        this.load.image('bigexplosion', 'assets/bigexplosion.png');
        this.load.image('logo', 'assets/logo.png');
        
        this.load.audio('gameMusic', 'assets/rhythm_music.mp3');
    }

    create() {
        // Reset all variables
        this.score = 0;
        this.health = 200;
        this.maxHealth = 200;
        this.screenShake = 0;
        this.waveNumber = 1;
        this.bossActive = false;
        this.rapidFire = false;
        this.shield = false;
        this.killCount = 0;
        this.lastCleanup = 0;
        this.lastShot = 0;
        this.bossMusicActive = false;
        this.laserActive = false;
        this.laserWarnings = [];
        this.laserBeams = [];
        this.horizontalLaserActive = false;
        this.horizontalLaserWarnings = [];
        this.horizontalLaserBeams = [];
        this.currentTrack = Phaser.Math.Between(1, 4);
        this.bossesDefeated = 0;
        this.bombActive = false;
        this.bombCircles = [];
        this.currentBeat = 0;
        
        const backgrounds = ['background', 'b1', 'b2', 'b3'];
        const randomBg = Phaser.Utils.Array.GetRandom(backgrounds);
        this.background = this.add.tileSprite(640, 360, 1280, 720, randomBg);
        
        this.player = this.add.sprite(100, 360, 'ship');
        this.player.setScale(0.33);
        
        this.player.anims.create({
            key: 'fly',
            frames: this.anims.generateFrameNumbers('ship', { start: 0, end: 2 }),
            frameRate: 15,
            repeat: -1
        });
        this.player.play('fly');
        
        this.physics.world.enable([this.player]);
        this.player.body.setCollideWorldBounds(true);
        
        this.bullets = this.physics.add.group();
        this.enemies = this.physics.add.group();
        this.bosses = this.physics.add.group();
        this.powerUps = this.physics.add.group();
        this.healthPacks = this.physics.add.group();
        this.bossBullets = this.physics.add.group();
        this.explosions = this.physics.add.group();
        this.kamikazeEnemies = this.physics.add.group();
        this.tankEnemies = this.physics.add.group();
        this.sniperEnemies = this.physics.add.group();
        this.sniperBullets = this.physics.add.group();
        this.stealthEnemies = this.physics.add.group();
        this.shielderEnemies = this.physics.add.group();
        this.splitterEnemies = this.physics.add.group();
        this.minerEnemies = this.physics.add.group();
        this.mines = this.physics.add.group();
        
        this.cursors = this.input.keyboard.createCursorKeys();
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        
        this.add.image(1200, 50, 'logo').setScale(0.15).setDepth(100);
        
        this.scoreText = this.add.text(16, 16, 'Score: 0', { fontFamily: 'Press Start 2P', fontSize: '20px', fill: '#fff' }).setDepth(11);
        this.healthBarBg = this.add.rectangle(16, 50, 200, 20, 0x333333).setOrigin(0, 0).setDepth(10);
        this.healthBar = this.add.rectangle(16, 50, 200, 20, 0x00ff00).setOrigin(0, 0).setDepth(11);
        this.healthText = this.add.text(16, 52, 'Health: 200', { fontFamily: 'Press Start 2P', fontSize: '14px', fill: '#fff' }).setDepth(12);
        this.waveText = this.add.text(16, 80, 'Wave: 1', { fontFamily: 'Press Start 2P', fontSize: '16px', fill: '#00ff00' }).setDepth(11);
        
        this.powerText = this.add.text(16, 105, '', { fontFamily: 'Press Start 2P', fontSize: '14px', fill: '#ffff00' }).setDepth(11);
        this.bossWarning = this.add.text(640, 100, '', { fontFamily: 'Press Start 2P', fontSize: '32px', fill: '#ff0000' }).setOrigin(0.5).setDepth(11);
        
        this.enemyTimer = this.time.addEvent({
            delay: 700,
            callback: this.spawnEnemy,
            callbackScope: this,
            loop: true
        });
        
        this.enemyWaveTimer = this.time.addEvent({
            delay: 4500,
            callback: this.spawnEnemyWave,
            callbackScope: this,
            loop: true
        });
        
        this.powerUpTimer = this.time.addEvent({
            delay: 12000,
            callback: this.spawnPowerUp,
            callbackScope: this,
            loop: true
        });
        
        this.healthTimer = this.time.addEvent({
            delay: 15000,
            callback: this.spawnHealth,
            callbackScope: this,
            loop: true
        });
        
        this.bossTimer = this.time.addEvent({
            delay: 45000,
            callback: this.spawnRandomBoss,
            callbackScope: this,
            loop: true
        });
        
        this.waveTimer = this.time.addEvent({
            delay: 25000,
            callback: this.nextWave,
            callbackScope: this,
            loop: true
        });
        
        this.laserTimer = this.time.addEvent({
            delay: 18000,
            callback: this.startLaserAttack,
            callbackScope: this,
            loop: true
        });
        
        this.musicChangeTimer = this.time.addEvent({
            delay: 40000,
            callback: this.changeMusic,
            callbackScope: this,
            loop: true
        });
        
        this.horizontalLaserTimer = this.time.addEvent({
            delay: 22000,
            callback: this.startHorizontalLaserAttack,
            callbackScope: this,
            loop: true
        });
        
        this.specialEnemyTimer = this.time.addEvent({
            delay: 5000,
            callback: this.spawnSpecialEnemy,
            callbackScope: this,
            loop: true
        });
        
        this.bombTimer = this.time.addEvent({
            delay: 16000,
            callback: this.spawnBomb,
            callbackScope: this,
            loop: true
        });
        
        this.chainExplosionTimer = this.time.addEvent({
            delay: 20000,
            callback: this.spawnChainExplosion,
            callbackScope: this,
            loop: true
        });
        
        // Setup generated audio
        this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
        this.setupGeneratedSounds();
        this.setupRhythmSystem();
        
        this.physics.add.overlap(this.bullets, this.enemies, this.hitEnemy, null, this);
        this.physics.add.overlap(this.player, this.enemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.bosses, this.hitBoss, null, this);
        this.physics.add.overlap(this.player, this.bosses, this.hitBossPlayer, null, this);
        this.physics.add.overlap(this.player, this.powerUps, this.collectPowerUp, null, this);
        this.physics.add.overlap(this.player, this.healthPacks, this.collectHealth, null, this);
        this.physics.add.overlap(this.player, this.bossBullets, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.kamikazeEnemies, this.hitKamikaze, null, this);
        this.physics.add.overlap(this.player, this.kamikazeEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.tankEnemies, this.hitTank, null, this);
        this.physics.add.overlap(this.player, this.tankEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.sniperEnemies, this.hitSniper, null, this);
        this.physics.add.overlap(this.player, this.sniperEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.player, this.sniperBullets, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.stealthEnemies, this.hitStealth, null, this);
        this.physics.add.overlap(this.player, this.stealthEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.shielderEnemies, this.hitShielder, null, this);
        this.physics.add.overlap(this.player, this.shielderEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.splitterEnemies, this.hitSplitter, null, this);
        this.physics.add.overlap(this.player, this.splitterEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.bullets, this.minerEnemies, this.hitMiner, null, this);
        this.physics.add.overlap(this.player, this.minerEnemies, this.hitPlayer, null, this);
        this.physics.add.overlap(this.player, this.mines, this.hitMine, null, this);
    }

    update() {
        this.background.tilePositionX += 2;
        
        if (this.screenShake > 0) {
            this.cameras.main.setScroll(
                Phaser.Math.Between(-this.screenShake, this.screenShake),
                Phaser.Math.Between(-this.screenShake, this.screenShake)
            );
            this.screenShake -= 0.5;
        } else {
            this.cameras.main.setScroll(0, 0);
        }
        
        const speed = this.rapidFire ? 11 : 9;
        if (this.cursors.left.isDown) this.player.x -= speed;
        if (this.cursors.right.isDown) this.player.x += speed;
        if (this.cursors.up.isDown) this.player.y -= speed;
        if (this.cursors.down.isDown) this.player.y += speed;
        
        // Continuous shooting when holding space
        if (this.spaceKey.isDown) {
            const fireRate = this.rapidFire ? 100 : 200;
            if (!this.lastShot || this.time.now - this.lastShot > fireRate) {
                this.shoot();
                this.lastShot = this.time.now;
            }
        }
        
        this.updateBullets();
        this.updateEnemies();
        this.updateSpecialEnemies();
        this.updateBosses();
        this.updatePowerUps();
        this.updateExplosions();
        
        if (this.time.now - this.lastCleanup > 3000) {
            this.cleanup();
            this.lastCleanup = this.time.now;
        }
    }
    
    updateBullets() {
        const bullets = this.bullets.children.entries;
        for (let i = bullets.length - 1; i >= 0; i--) {
            const bullet = bullets[i];
            if (!bullet || !bullet.active) continue;
            bullet.x += 10;
            if (bullet.x > 1300) bullet.destroy();
        }
    }
    
    updateEnemies() {
        const enemies = this.enemies.children.entries;
        const waveSpeed = 2.5 + this.waveNumber * 0.5;
        const time = this.time.now;
        
        for (let i = enemies.length - 1; i >= 0; i--) {
            const enemy = enemies[i];
            if (!enemy || !enemy.active) continue;
            enemy.x -= waveSpeed;
            
            if (enemy.pattern === 'zigzag') {
                enemy.y += Math.sin(time * 0.008 + i) * 4;
            } else if (enemy.pattern === 'circle') {
                enemy.y += Math.cos(time * 0.006 + i) * 3;
            } else if (enemy.pattern === 'wave') {
                enemy.y = enemy.startY + Math.sin((time - enemy.startTime) * 0.005) * 100;
            } else if (enemy.pattern === 'diagonal') {
                enemy.y += (i % 2 === 0 ? 2 : -2);
            } else if (enemy.pattern === 'spiral') {
                const spiralTime = (time - enemy.startTime) * 0.003;
                enemy.y = enemy.startY + Math.sin(spiralTime) * (50 + spiralTime * 10);
            } else {
                enemy.y += Math.sin(time * 0.004 + i) * 2;
            }
            
            if (enemy.x < -50) enemy.destroy();
        }
    }
    
    updateBosses() {
        const bosses = this.bosses.children.entries;
        const time = this.time.now;
        
        if (bosses.length === 0 && this.bossActive) {
            this.bossActive = false;
            this.stopBossMusic();
        }
        
        for (let i = bosses.length - 1; i >= 0; i--) {
            const boss = bosses[i];
            if (!boss || !boss.active) {
                if (this.bossActive) {
                    this.bossActive = false;
                    this.stopBossMusic();
                }
                continue;
            }
            
            // Move boss to center screen first
            if (boss.x > boss.targetX) {
                boss.x -= 2;
            } else {
                // Unpredictable movement patterns
                if (time % 2000 < 50) {
                    boss.targetY = Phaser.Math.Between(150, 570);
                    boss.movePhase = (boss.movePhase + 1) % 3;
                }
                
                const dy = boss.targetY - boss.y;
                boss.y += dy * 0.05;
                
                // سرعت شلیک بر اساس موج
                const fireRateMultiplier = Math.max(0.5, 1 - this.waveNumber * 0.1);
                
                if (boss.bossType === 'boss1') {
                    boss.x += Math.sin(time * 0.002) * 2;
                    if (time % (1000 * fireRateMultiplier) < 50) this.bossShoots(boss);
                } else if (boss.bossType === 'boss2') {
                    boss.x += Math.cos(time * 0.003) * 3;
                    boss.y += Math.sin(time * 0.004) * 2;
                    if (time % (700 * fireRateMultiplier) < 50) this.bossMultiShoot(boss);
                } else if (boss.bossType === 'boss3') {
                    boss.x += Math.sin(time * 0.001) * 4;
                    boss.rotation += 0.01;
                    if (time % (400 * fireRateMultiplier) < 50) this.bossCircleShoot(boss);
                }
            }
            
            if (boss.x < -150 || boss.x > 1400) {
                boss.destroy();
                this.bossActive = false;
                this.stopBossMusic();
            }
        }
        
        const bossBullets = this.bossBullets.children.entries;
        for (let i = bossBullets.length - 1; i >= 0; i--) {
            const bullet = bossBullets[i];
            bullet.x -= bullet.speed || 8;
            bullet.y += bullet.ySpeed || 0;
            if (bullet.x < -50) bullet.destroy();
        }
    }
    
    updatePowerUps() {
        const powerUps = this.powerUps.children.entries;
        const healthPacks = this.healthPacks.children.entries;
        const time = this.time.now;
        
        for (let i = powerUps.length - 1; i >= 0; i--) {
            const powerup = powerUps[i];
            powerup.x -= 2;
            powerup.y += Math.sin(time * 0.01) * 1;
            powerup.rotation += 0.05;
            if (powerup.x < -50) powerup.destroy();
        }
        
        for (let i = healthPacks.length - 1; i >= 0; i--) {
            const health = healthPacks[i];
            health.x -= 2;
            health.y += Math.sin(time * 0.01) * 1;
            health.rotation += 0.05;
            if (health.x < -50) health.destroy();
        }
    }
    
    updateExplosions() {
        const explosions = this.explosions.children.entries;
        for (let i = explosions.length - 1; i >= 0; i--) {
            const explosion = explosions[i];
            explosion.alpha -= 0.08;
            explosion.scaleX += 0.02;
            explosion.scaleY += 0.02;
            if (explosion.alpha <= 0) explosion.destroy();
        }
    }
    
    cleanup() {
        // Clean bullets
        this.bullets.children.entries.forEach(bullet => {
            if (bullet && (bullet.x > 1400 || bullet.x < -100)) bullet.destroy();
        });
        
        // Clean enemies
        this.enemies.children.entries.forEach(enemy => {
            if (enemy && enemy.x < -100) enemy.destroy();
        });
        
        // Clean boss bullets
        this.bossBullets.children.entries.forEach(bullet => {
            if (bullet && (bullet.x < -100 || bullet.y < -100 || bullet.y > 800)) bullet.destroy();
        });
        
        // Clean special enemies
        this.kamikazeEnemies.children.entries.forEach(enemy => {
            if (enemy && (enemy.x < -100 || enemy.x > 1400)) enemy.destroy();
        });
        
        this.tankEnemies.children.entries.forEach(enemy => {
            if (enemy && enemy.x < -100) enemy.destroy();
        });
        
        this.sniperEnemies.children.entries.forEach(enemy => {
            if (enemy && enemy.x < -100) enemy.destroy();
        });
        
        this.sniperBullets.children.entries.forEach(bullet => {
            if (bullet && bullet.x < -100) bullet.destroy();
        });
        
        // Clean power-ups
        this.powerUps.children.entries.forEach(powerup => {
            if (powerup && powerup.x < -100) powerup.destroy();
        });
        
        this.healthPacks.children.entries.forEach(health => {
            if (health && health.x < -100) health.destroy();
        });
    }
    
    setupGeneratedSounds() {
        // No setup needed for generated sounds
    }
    
    playSound(type) {
        if (!this.audioContext) return;
        
        const oscillator = this.audioContext.createOscillator();
        const gainNode = this.audioContext.createGain();
        
        oscillator.connect(gainNode);
        gainNode.connect(this.audioContext.destination);
        
        switch(type) {
            case 'playerShoot':
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(400, this.audioContext.currentTime + 0.1);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.1);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.1);
                break;
                
            case 'enemyShoot':
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(150, this.audioContext.currentTime + 0.15);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.15);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.15);
                break;
                
            case 'explosionSmall':
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 0.3);
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.3);
                break;
                
            case 'explosionBig':
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(30, this.audioContext.currentTime + 0.5);
                gainNode.gain.setValueAtTime(0.6, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.5);
                break;
                
            case 'powerupCollect':
                oscillator.frequency.setValueAtTime(400, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime + 0.1);
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.2);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.3);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.3);
                break;
                
            case 'bossWarning':
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime + 0.5);
                oscillator.frequency.setValueAtTime(100, this.audioContext.currentTime + 1);
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 1);
                break;
                
            case 'playerHit':
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(150, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(75, this.audioContext.currentTime + 0.4);
                gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.4);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.4);
                break;
                
            case 'shieldEnd':
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(600, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(200, this.audioContext.currentTime + 0.6);
                gainNode.gain.setValueAtTime(0.4, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.6);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.6);
                break;
                
            case 'laserWarning':
                oscillator.type = 'triangle';
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(1000, this.audioContext.currentTime + 0.2);
                oscillator.frequency.setValueAtTime(800, this.audioContext.currentTime + 0.4);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.5);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.5);
                break;
                
            case 'laserCharge':
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(200, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(1200, this.audioContext.currentTime + 1.5);
                gainNode.gain.setValueAtTime(0.2, this.audioContext.currentTime);
                gainNode.gain.linearRampToValueAtTime(0.4, this.audioContext.currentTime + 1.5);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 1.5);
                break;
                
            case 'laserFire':
                oscillator.type = 'square';
                oscillator.frequency.setValueAtTime(1500, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(100, this.audioContext.currentTime + 0.8);
                gainNode.gain.setValueAtTime(0.5, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.8);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.8);
                break;
                
            case 'bombWarning':
                oscillator.type = 'sine';
                oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime);
                oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime + 0.15);
                oscillator.frequency.setValueAtTime(440, this.audioContext.currentTime + 0.3);
                oscillator.frequency.setValueAtTime(880, this.audioContext.currentTime + 0.45);
                gainNode.gain.setValueAtTime(0.3, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 0.6);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 0.6);
                break;
                
            case 'bombExplode':
                oscillator.type = 'sawtooth';
                oscillator.frequency.setValueAtTime(300, this.audioContext.currentTime);
                oscillator.frequency.exponentialRampToValueAtTime(50, this.audioContext.currentTime + 1);
                gainNode.gain.setValueAtTime(0.6, this.audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, this.audioContext.currentTime + 1);
                oscillator.start();
                oscillator.stop(this.audioContext.currentTime + 1);
                break;
        }
    }
    
    setupRhythmSystem() {
        if (!this.sound.get('gameMusic')) {
            this.rhythmMusic = this.sound.add('gameMusic', { volume: 0.4, loop: true });
            this.rhythmMusic.play();
        } else {
            this.rhythmMusic = this.sound.get('gameMusic');
            if (!this.rhythmMusic.isPlaying) {
                this.rhythmMusic.play();
            }
        }
        
        this.rhythmBeatDetector = {
            bpm: 120,
            energyHistory: new Array(100).fill(0),
            spectralFlux: new Array(50).fill(0),
            phase: 'intro',
            subPhase: 0
        };
        
        const duration = this.rhythmMusic.duration;
        const estimatedBPM = Math.floor(Math.max(100, Math.min(140, duration * 1.8)));
        this.rhythmBeatDetector.bpm = estimatedBPM;
        const beatInterval = 60000 / estimatedBPM;
        
        this.time.addEvent({
            delay: beatInterval,
            callback: this.onRhythmBeat,
            callbackScope: this,
            loop: true
        });
        
        this.time.addEvent({
            delay: 100,
            callback: this.advancedMusicAnalysis,
            callbackScope: this,
            loop: true
        });
    }
    
    advancedMusicAnalysis() {
        if (!this.rhythmMusic || !this.rhythmBeatDetector) return;
        
        const progress = this.rhythmMusic.seek / this.rhythmMusic.duration;
        
        const simulatedEnergy = Math.sin(progress * Math.PI * 8) * 0.5 + 
                               Math.sin(progress * Math.PI * 16) * 0.3 + 
                               Math.random() * 0.2;
        
        this.rhythmBeatDetector.energyHistory.shift();
        this.rhythmBeatDetector.energyHistory.push(simulatedEnergy);
        
        const avgEnergy = this.rhythmBeatDetector.energyHistory.reduce((a, b) => a + b) / this.rhythmBeatDetector.energyHistory.length;
        const flux = Math.abs(simulatedEnergy - avgEnergy);
        this.rhythmBeatDetector.spectralFlux.shift();
        this.rhythmBeatDetector.spectralFlux.push(flux);
        
        const oldPhase = this.rhythmBeatDetector.phase;
        
        if (progress < 0.12) {
            this.rhythmBeatDetector.phase = 'intro';
            this.rhythmBeatDetector.subPhase = Math.floor(progress / 0.04);
        } else if (progress < 0.28) {
            this.rhythmBeatDetector.phase = 'buildup';
            this.rhythmBeatDetector.subPhase = Math.floor((progress - 0.12) / 0.04);
        } else if (progress < 0.68) {
            this.rhythmBeatDetector.phase = 'drop';
            this.rhythmBeatDetector.subPhase = Math.floor((progress - 0.28) / 0.08);
        } else if (progress < 0.88) {
            this.rhythmBeatDetector.phase = 'breakdown';
            this.rhythmBeatDetector.subPhase = Math.floor((progress - 0.68) / 0.05);
        } else {
            this.rhythmBeatDetector.phase = 'outro';
            this.rhythmBeatDetector.subPhase = Math.floor((progress - 0.88) / 0.04);
        }
        
        if (oldPhase !== this.rhythmBeatDetector.phase) {
            this.onPhaseTransition();
        }
    }
    
    onPhaseTransition() {
        this.screenFlash(0xff00ff, 150);
        this.spawnRhythmVerticalLaser();
    }
    
    getRhythmIntensity() {
        if (!this.rhythmBeatDetector) return 0.3;
        
        const phase = this.rhythmBeatDetector.phase;
        const subPhase = this.rhythmBeatDetector.subPhase;
        
        let baseIntensity = 0.3;
        
        switch(phase) {
            case 'intro':
                baseIntensity = 0.15 + (subPhase * 0.03);
                break;
            case 'buildup':
                baseIntensity = 0.25 + (subPhase * 0.05);
                break;
            case 'drop':
                baseIntensity = 0.5 + (Math.sin(subPhase * 0.5) * 0.1);
                break;
            case 'breakdown':
                baseIntensity = 0.35 - (subPhase * 0.03);
                break;
            case 'outro':
                baseIntensity = 0.2 - (subPhase * 0.03);
                break;
        }
        
        return Math.min(0.6, baseIntensity);
    }
    
    onRhythmBeat() {
        this.currentBeat++;
        
        const intensity = this.getRhythmIntensity();
        const pattern = this.currentBeat % 8;
        const phase = this.rhythmBeatDetector?.phase || 'intro';
        
        const shouldAttack = Math.random() < intensity;
        
        if (shouldAttack) {
            if (pattern === 0) {
                this.spawnRhythmVerticalLaser();
            } else if (pattern === 4) {
                this.spawnRhythmHorizontalLaser();
            } else if (pattern === 2 && phase === 'drop') {
                this.spawnRhythmBomb();
            }
        }
    }
    
    spawnRhythmVerticalLaser() {
        const x = Phaser.Math.Between(100, 1180);
        const warning = this.add.circle(x, 40, 15, 0xff00ff);
        warning.setDepth(16);
        
        this.tweens.add({
            targets: warning,
            alpha: 0,
            duration: 200,
            yoyo: true,
            repeat: 2
        });
        
        const beatInterval = 60000 / this.rhythmBeatDetector.bpm;
        this.time.delayedCall(beatInterval * 0.5, () => {
            warning.destroy();
            const beam = this.add.rectangle(x, 360, 40, 720, 0xff00ff, 0.8);
            beam.setDepth(14);
            this.playSound('laserFire');
            
            const beamLeft = x - 20;
            const beamRight = x + 20;
            if (this.player.x > beamLeft && this.player.x < beamRight && !this.shield) {
                this.health -= 10;
                this.updateHealthDisplay();
                this.playSound('playerHit');
                this.screenShake = 15;
                if (this.health <= 0) {
                    this.registry.set('currentScore', this.score);
                    this.scene.start('GameOver');
                }
            }
            
            this.time.delayedCall(300, () => beam.destroy());
        });
    }
    
    spawnRhythmHorizontalLaser() {
        const y = Phaser.Math.Between(100, 620);
        const warning = this.add.circle(1240, y, 15, 0xff00ff);
        warning.setDepth(16);
        
        this.tweens.add({
            targets: warning,
            alpha: 0,
            duration: 200,
            yoyo: true,
            repeat: 2
        });
        
        const beatInterval = 60000 / this.rhythmBeatDetector.bpm;
        this.time.delayedCall(beatInterval * 0.5, () => {
            warning.destroy();
            const beam = this.add.rectangle(640, y, 1280, 40, 0xff00ff, 0.8);
            beam.setDepth(14);
            this.playSound('laserFire');
            
            const beamTop = y - 20;
            const beamBottom = y + 20;
            if (this.player.y > beamTop && this.player.y < beamBottom && !this.shield) {
                this.health -= 10;
                this.updateHealthDisplay();
                this.playSound('playerHit');
                this.screenShake = 15;
                if (this.health <= 0) {
                    this.registry.set('currentScore', this.score);
                    this.scene.start('GameOver');
                }
            }
            
            this.time.delayedCall(300, () => beam.destroy());
        });
    }
    
    spawnRhythmBomb() {
        const x = Phaser.Math.Between(200, 1080);
        const y = Phaser.Math.Between(150, 570);
        
        const warning = this.add.circle(x, y, 60, 0xff00ff, 0.3);
        warning.setStrokeStyle(3, 0xff00ff);
        warning.setDepth(15);
        
        this.tweens.add({
            targets: warning,
            scaleX: 1.2,
            scaleY: 1.2,
            duration: 250,
            yoyo: true,
            repeat: 1
        });
        
        const beatInterval = 60000 / this.rhythmBeatDetector.bpm;
        this.time.delayedCall(beatInterval * 0.5, () => {
            warning.destroy();
            const bomb = this.add.circle(x, y, 60, 0xff00ff, 0.6);
            bomb.setDepth(14);
            this.playSound('bombExplode');
            
            this.tweens.add({
                targets: bomb,
                scaleX: 1.5,
                scaleY: 1.5,
                alpha: 0,
                duration: 300,
                onComplete: () => bomb.destroy()
            });
            
            const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
            if (distance < 60 && !this.shield) {
                this.health -= 8;
                this.updateHealthDisplay();
                this.playSound('playerHit');
                this.screenShake = 15;
                if (this.health <= 0) {
                    this.registry.set('currentScore', this.score);
                    this.scene.start('GameOver');
                }
            }
        });
    }
    

    
    startBackgroundMusic() {
        if (!this.audioContext) return;
        
        // Multiple music tracks
        const tracks = {
            1: [
                // Epic space battle
                220, 220, 247, 277, 247, 220, 196, 220,
                220, 220, 247, 277, 247, 220, 196, 185,
                196, 196, 220, 247, 220, 196, 175, 196,
                185, 185, 196, 220, 196, 185, 165, 175,
                220, 247, 277, 294, 330, 370, 392, 440,
                440, 392, 370, 330, 294, 277, 247, 220
            ],
            2: [
                // Dark aggressive
                165, 165, 185, 196, 185, 165, 147, 165,
                147, 147, 165, 185, 165, 147, 131, 147,
                185, 196, 220, 247, 220, 196, 185, 196,
                220, 247, 277, 294, 277, 247, 220, 196,
                165, 147, 131, 117, 131, 147, 165, 185,
                196, 220, 247, 277, 294, 330, 370, 392
            ],
            3: [
                // Fast intense
                294, 330, 370, 392, 440, 494, 523, 587,
                587, 523, 494, 440, 392, 370, 330, 294,
                247, 277, 294, 330, 370, 392, 440, 494,
                494, 440, 392, 370, 330, 294, 277, 247,
                220, 247, 277, 294, 330, 370, 392, 440,
                440, 392, 370, 330, 294, 277, 247, 220
            ],
            4: [
                // Mysterious
                185, 196, 185, 175, 165, 175, 185, 196,
                220, 196, 185, 175, 165, 147, 131, 147,
                165, 175, 185, 196, 220, 247, 277, 294,
                277, 247, 220, 196, 185, 175, 165, 147,
                196, 220, 247, 277, 294, 330, 370, 392,
                370, 330, 294, 277, 247, 220, 196, 185
            ]
        };
        
        const melody = tracks[this.currentTrack];
        
        let noteIndex = 0;
        
        const playNote = () => {
            if (!this.audioContext) return;
            
            // Main note
            const osc1 = this.audioContext.createOscillator();
            const gain1 = this.audioContext.createGain();
            osc1.connect(gain1);
            gain1.connect(this.audioContext.destination);
            osc1.type = 'square';
            osc1.frequency.setValueAtTime(melody[noteIndex], this.audioContext.currentTime);
            gain1.gain.setValueAtTime(0, this.audioContext.currentTime);
            gain1.gain.linearRampToValueAtTime(0.08, this.audioContext.currentTime + 0.02);
            gain1.gain.linearRampToValueAtTime(0.05, this.audioContext.currentTime + 0.15);
            gain1.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.3);
            osc1.start(this.audioContext.currentTime);
            osc1.stop(this.audioContext.currentTime + 0.3);
            
            // Bass harmony
            const osc2 = this.audioContext.createOscillator();
            const gain2 = this.audioContext.createGain();
            osc2.connect(gain2);
            gain2.connect(this.audioContext.destination);
            osc2.type = 'sawtooth';
            osc2.frequency.setValueAtTime(melody[noteIndex] / 2, this.audioContext.currentTime);
            gain2.gain.setValueAtTime(0, this.audioContext.currentTime);
            gain2.gain.linearRampToValueAtTime(0.06, this.audioContext.currentTime + 0.02);
            gain2.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.3);
            osc2.start(this.audioContext.currentTime);
            osc2.stop(this.audioContext.currentTime + 0.3);
            
            noteIndex = (noteIndex + 1) % melody.length;
        };
        
        playNote();
        
        this.musicTimer = this.time.addEvent({
            delay: 300,
            callback: playNote,
            loop: true
        });
    }
    
    startBossMusic() {
        if (!this.audioContext) return;
        if (this.bossMusicActive) return;
        
        this.bossMusicActive = true;
        
        if (this.musicTimer) {
            this.musicTimer.paused = true;
        }
        
        if (this.bossMusicTimer) {
            this.bossMusicTimer.destroy();
        }
        
        const bossNotes = [110, 110, 98, 98, 87, 87, 73, 73];
        let bossIndex = 0;
        
        const playBossBeat = () => {
            if (!this.audioContext || !this.bossMusicActive) return;
            
            const oscillator = this.audioContext.createOscillator();
            const gainNode = this.audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(this.audioContext.destination);
            
            oscillator.type = 'square';
            oscillator.frequency.setValueAtTime(bossNotes[bossIndex], this.audioContext.currentTime);
            
            gainNode.gain.setValueAtTime(0, this.audioContext.currentTime);
            gainNode.gain.linearRampToValueAtTime(0.2, this.audioContext.currentTime + 0.02);
            gainNode.gain.linearRampToValueAtTime(0, this.audioContext.currentTime + 0.15);
            
            oscillator.start(this.audioContext.currentTime);
            oscillator.stop(this.audioContext.currentTime + 0.15);
            
            bossIndex = (bossIndex + 1) % bossNotes.length;
        };
        
        playBossBeat();
        
        this.bossMusicTimer = this.time.addEvent({
            delay: 150,
            callback: playBossBeat,
            loop: true
        });
    }
    
    stopBossMusic() {
        if (!this.bossMusicActive) return;
        
        this.bossMusicActive = false;
        
        if (this.bossMusicTimer) {
            this.bossMusicTimer.destroy();
            this.bossMusicTimer = null;
        }
        
        if (this.musicTimer) {
            this.musicTimer.paused = false;
        }
    }
    
    startLaserAttack() {
        if (this.bossActive || this.laserActive) return;
        
        this.laserActive = true;
        this.playSound('laserWarning');
        
        // Flash red at top
        const redFlash = this.add.rectangle(640, 30, 1280, 60, 0xff0000, 0.5);
        redFlash.setDepth(15);
        
        this.tweens.add({
            targets: redFlash,
            alpha: 0,
            duration: 300,
            yoyo: true,
            repeat: 5,
            onComplete: () => redFlash.destroy()
        });
        
        // Create 3-5 warning points
        const numLasers = Phaser.Math.Between(3, 5);
        
        for (let i = 0; i < numLasers; i++) {
            const x = Phaser.Math.Between(100, 1180);
            
            // Warning indicator
            const warning = this.add.circle(x, 40, 15, 0xff0000);
            warning.setDepth(16);
            this.laserWarnings.push({ x: x, graphic: warning });
            
            // Blinking effect
            this.tweens.add({
                targets: warning,
                alpha: 0,
                duration: 200,
                yoyo: true,
                repeat: 9
            });
        }
        
        // Charge sound
        this.time.delayedCall(500, () => {
            this.playSound('laserCharge');
        });
        
        // Fire lasers after 2 seconds
        this.time.delayedCall(2000, () => {
            this.fireLasers();
        });
    }
    
    fireLasers() {
        this.playSound('laserFire');
        
        this.laserWarnings.forEach(warning => {
            warning.graphic.destroy();
            
            // Create laser beam
            const beam = this.add.rectangle(warning.x, 360, 40, 720, 0xff0000, 0.8);
            beam.setDepth(14);
            this.laserBeams.push(beam);
            
            // Check collision with player
            const beamLeft = warning.x - 20;
            const beamRight = warning.x + 20;
            
            if (this.player.x > beamLeft && this.player.x < beamRight) {
                if (!this.shield) {
                    this.health -= 10;
                    this.updateHealthDisplay();
                    this.playSound('playerHit');
                    this.screenShake = 15;
                    
                    if (this.health <= 0) {
                        this.registry.set('currentScore', this.score);
                        this.scene.start('GameOver');
                    }
                }
            }
        });
        
        // Remove lasers after 0.5 seconds
        this.time.delayedCall(500, () => {
            this.laserBeams.forEach(beam => beam.destroy());
            this.laserBeams = [];
            this.laserWarnings = [];
            this.laserActive = false;
        });
    }
    
    changeMusic() {
        // Change to random track
        const oldTrack = this.currentTrack;
        do {
            this.currentTrack = Phaser.Math.Between(1, 4);
        } while (this.currentTrack === oldTrack);
        
        // Stop current music
        if (this.musicTimer) {
            this.musicTimer.destroy();
        }
        
        // Start new track
        this.startBackgroundMusic();
    }
    
    spawnSpecialEnemy() {
        if (this.bossesDefeated < 2) return;
        if (Math.random() > 0.6) return;
        
        const types = ['kamikaze', 'tank', 'sniper', 'stealth', 'shielder', 'splitter', 'miner'];
        const type = Phaser.Utils.Array.GetRandom(types);
        const y = Phaser.Math.Between(100, 620);
        
        if (type === 'kamikaze') {
            const kamikaze = this.physics.add.sprite(1300, y, 'enemy');
            kamikaze.setScale(0.12);
            kamikaze.setTint(0xff8800);
            this.kamikazeEnemies.add(kamikaze);
        } else if (type === 'tank') {
            const tank = this.physics.add.sprite(1300, y, 'enemy');
            tank.setScale(0.15);
            tank.setTint(0x888888);
            tank.health = 8;
            this.tankEnemies.add(tank);
        } else if (type === 'sniper') {
            const sniper = this.physics.add.sprite(1300, y, 'enemy');
            sniper.setScale(0.1);
            sniper.setTint(0x00ffff);
            sniper.lastShot = 0;
            this.sniperEnemies.add(sniper);
        } else if (type === 'stealth') {
            const stealth = this.physics.add.sprite(1300, y, 'enemy');
            stealth.setScale(0.1);
            stealth.setTint(0x8800ff);
            stealth.alpha = 0.3;
            stealth.stealthTimer = 0;
            this.stealthEnemies.add(stealth);
        } else if (type === 'shielder') {
            const shielder = this.physics.add.sprite(1300, y, 'enemy');
            shielder.setScale(0.13);
            shielder.setTint(0x00ff88);
            shielder.health = 3;
            shielder.shieldActive = true;
            this.shielderEnemies.add(shielder);
        } else if (type === 'splitter') {
            const splitter = this.physics.add.sprite(1300, y, 'enemy');
            splitter.setScale(0.11);
            splitter.setTint(0xffff00);
            splitter.health = 2;
            this.splitterEnemies.add(splitter);
        } else if (type === 'miner') {
            const miner = this.physics.add.sprite(1300, y, 'enemy');
            miner.setScale(0.09);
            miner.setTint(0xff00ff);
            miner.lastMine = 0;
            this.minerEnemies.add(miner);
        }
    }
    
    updateSpecialEnemies() {
        const time = this.time.now;
        
        this.kamikazeEnemies.children.entries.forEach(kamikaze => {
            if (!kamikaze || !kamikaze.active) return;
            const dx = this.player.x - kamikaze.x;
            const dy = this.player.y - kamikaze.y;
            const angle = Math.atan2(dy, dx);
            kamikaze.x += Math.cos(angle) * 5;
            kamikaze.y += Math.sin(angle) * 5;
            kamikaze.rotation = angle;
            if (kamikaze.x < -50) kamikaze.destroy();
        });
        
        this.tankEnemies.children.entries.forEach(tank => {
            if (!tank || !tank.active) return;
            tank.x -= 1.5;
            tank.y += Math.sin(time * 0.002) * 1;
            if (tank.x < -50) tank.destroy();
        });
        
        this.sniperEnemies.children.entries.forEach(sniper => {
            if (!sniper || !sniper.active) return;
            sniper.x -= 0.5;
            sniper.y += Math.sin(time * 0.003) * 2;
            
            if (sniper.x < 1100 && time - sniper.lastShot > 1500) {
                this.sniperShoot(sniper);
                sniper.lastShot = time;
            }
            
            if (sniper.x < -50) sniper.destroy();
        });
        
        this.sniperBullets.children.entries.forEach(bullet => {
            bullet.x -= 7;
            if (bullet.x < -50) bullet.destroy();
        });
        
        this.stealthEnemies.children.entries.forEach(stealth => {
            if (!stealth || !stealth.active) return;
            stealth.x -= 3;
            stealth.y += Math.sin(time * 0.005) * 3;
            
            if (time - stealth.stealthTimer > 2000) {
                stealth.alpha = stealth.alpha === 0.3 ? 0.9 : 0.3;
                stealth.stealthTimer = time;
            }
            
            if (stealth.x < -50) stealth.destroy();
        });
        
        this.shielderEnemies.children.entries.forEach(shielder => {
            if (!shielder || !shielder.active) return;
            shielder.x -= 2;
            shielder.y += Math.sin(time * 0.003) * 2;
            
            if (shielder.shieldActive) {
                shielder.alpha = 0.7 + Math.sin(time * 0.01) * 0.3;
            }
            
            if (shielder.x < -50) shielder.destroy();
        });
        
        this.splitterEnemies.children.entries.forEach(splitter => {
            if (!splitter || !splitter.active) return;
            splitter.x -= 2.5;
            splitter.y += Math.cos(time * 0.004) * 2;
            if (splitter.x < -50) splitter.destroy();
        });
        
        this.minerEnemies.children.entries.forEach(miner => {
            if (!miner || !miner.active) return;
            miner.x -= 1.8;
            miner.y += Math.sin(time * 0.003) * 1.5;
            
            if (time - miner.lastMine > 3000 && miner.x < 1100) {
                this.dropMine(miner.x, miner.y);
                miner.lastMine = time;
            }
            
            if (miner.x < -50) miner.destroy();
        });
        
        this.mines.children.entries.forEach(mine => {
            if (!mine || !mine.active) return;
            mine.y += Math.sin(time * 0.005 + mine.x * 0.01) * 1;
            mine.rotation += 0.02;
        });
    }
    
    sniperShoot(sniper) {
        const bullet = this.physics.add.sprite(sniper.x - 30, sniper.y, 'enemybullet');
        bullet.setScale(0.05);
        bullet.setTint(0x00ffff);
        this.sniperBullets.add(bullet);
        this.playSound('enemyShoot');
    }
    
    hitKamikaze(bullet, kamikaze) {
        bullet.destroy();
        kamikaze.destroy();
        this.createExplosion(kamikaze.x, kamikaze.y);
        this.score += 30;
        this.scoreText.setText('Score: ' + this.score);
    }
    
    hitTank(bullet, tank) {
        bullet.destroy();
        tank.health--;
        tank.setTint(0xff0000);
        this.time.delayedCall(100, () => tank.setTint(0x888888));
        
        if (tank.health <= 0) {
            tank.destroy();
            this.createExplosion(tank.x, tank.y);
            this.score += 45;
            this.scoreText.setText('Score: ' + this.score);
        }
    }
    
    hitSniper(bullet, sniper) {
        bullet.destroy();
        sniper.destroy();
        this.createExplosion(sniper.x, sniper.y);
        this.score += 25;
        this.scoreText.setText('Score: ' + this.score);
    }
    
    hitStealth(bullet, stealth) {
        bullet.destroy();
        stealth.destroy();
        this.createExplosion(stealth.x, stealth.y);
        this.score += 35;
        this.scoreText.setText('Score: ' + this.score);
    }
    
    hitShielder(bullet, shielder) {
        bullet.destroy();
        
        if (shielder.shieldActive) {
            shielder.shieldActive = false;
            shielder.alpha = 1;
            shielder.setTint(0xff0000);
            this.time.delayedCall(100, () => shielder.setTint(0x00ff88));
            return;
        }
        
        shielder.health--;
        if (shielder.health <= 0) {
            shielder.destroy();
            this.createExplosion(shielder.x, shielder.y);
            this.score += 40;
            this.scoreText.setText('Score: ' + this.score);
        }
    }
    
    hitSplitter(bullet, splitter) {
        bullet.destroy();
        splitter.health--;
        
        if (splitter.health <= 0) {
            const x = splitter.x;
            const y = splitter.y;
            splitter.destroy();
            this.createExplosion(x, y);
            this.score += 30;
            this.scoreText.setText('Score: ' + this.score);
            
            for (let i = 0; i < 3; i++) {
                const angle = (i / 3) * Math.PI * 2;
                const mini = this.physics.add.sprite(x, y, 'enemy');
                mini.setScale(0.06);
                mini.setTint(0xffff00);
                mini.velocityX = Math.cos(angle) * 3;
                mini.velocityY = Math.sin(angle) * 3;
                this.enemies.add(mini);
            }
        }
    }
    
    hitMiner(bullet, miner) {
        bullet.destroy();
        miner.destroy();
        this.createExplosion(miner.x, miner.y);
        this.score += 28;
        this.scoreText.setText('Score: ' + this.score);
    }
    
    dropMine(x, y) {
        const mine = this.physics.add.sprite(x, y, 'enemybullet');
        mine.setScale(0.08);
        mine.setTint(0xff0000);
        this.mines.add(mine);
        
        this.tweens.add({
            targets: mine,
            alpha: 0.3,
            duration: 500,
            yoyo: true,
            repeat: -1
        });
    }
    
    hitMine(player, mine) {
        if (this.shield) {
            mine.destroy();
            this.createExplosion(mine.x, mine.y);
            return;
        }
        
        mine.destroy();
        this.createExplosion(player.x, player.y);
        this.playSound('explosionSmall');
        this.screenShake = 8;
        this.screenFlash(0xff6600, 120);
        this.health -= 8;
        this.updateHealthDisplay();
        
        if (this.health <= 0) {
            this.registry.set('currentScore', this.score);
            this.scene.start('GameOver');
        }
    }
    
    startHorizontalLaserAttack() {
        if (this.bossActive || this.laserActive || this.horizontalLaserActive) return;
        
        this.horizontalLaserActive = true;
        this.playSound('laserWarning');
        
        // Flash red at right side
        const redFlash = this.add.rectangle(1250, 360, 60, 720, 0xff0000, 0.5);
        redFlash.setDepth(15);
        
        this.tweens.add({
            targets: redFlash,
            alpha: 0,
            duration: 300,
            yoyo: true,
            repeat: 5,
            onComplete: () => redFlash.destroy()
        });
        
        // Create 3-5 warning points on right side
        const numLasers = Phaser.Math.Between(3, 5);
        
        for (let i = 0; i < numLasers; i++) {
            const y = Phaser.Math.Between(100, 620);
            
            // Warning indicator
            const warning = this.add.circle(1240, y, 15, 0xff0000);
            warning.setDepth(16);
            this.horizontalLaserWarnings.push({ y: y, graphic: warning });
            
            // Blinking effect
            this.tweens.add({
                targets: warning,
                alpha: 0,
                duration: 200,
                yoyo: true,
                repeat: 9
            });
        }
        
        // Charge sound
        this.time.delayedCall(500, () => {
            this.playSound('laserCharge');
        });
        
        // Fire lasers after 2 seconds
        this.time.delayedCall(2000, () => {
            this.fireHorizontalLasers();
        });
    }
    
    fireHorizontalLasers() {
        this.playSound('laserFire');
        
        this.horizontalLaserWarnings.forEach(warning => {
            warning.graphic.destroy();
            
            // Create horizontal laser beam
            const beam = this.add.rectangle(640, warning.y, 1280, 40, 0xff0000, 0.8);
            beam.setDepth(14);
            this.horizontalLaserBeams.push(beam);
            
            // Check collision with player
            const beamTop = warning.y - 20;
            const beamBottom = warning.y + 20;
            
            if (this.player.y > beamTop && this.player.y < beamBottom) {
                if (!this.shield) {
                    this.health -= 10;
                    this.updateHealthDisplay();
                    this.playSound('playerHit');
                    this.screenShake = 15;
                    
                    if (this.health <= 0) {
                        this.registry.set('currentScore', this.score);
                        this.scene.start('GameOver');
                    }
                }
            }
        });
        
        // Remove lasers after 0.5 seconds
        this.time.delayedCall(500, () => {
            this.horizontalLaserBeams.forEach(beam => beam.destroy());
            this.horizontalLaserBeams = [];
            this.horizontalLaserWarnings = [];
            this.horizontalLaserActive = false;
        });
    }
    
    spawnBomb() {
        // Spawn 2-3 bombs at once
        const numBombs = Phaser.Math.Between(2, 3);
        
        for (let i = 0; i < numBombs; i++) {
            this.time.delayedCall(i * 300, () => {
                this.createSingleBomb();
            });
        }
    }
    
    createSingleBomb() {
        // Random position
        const x = Phaser.Math.Between(200, 1080);
        const y = Phaser.Math.Between(150, 570);
        
        // Warning sound
        this.playSound('bombWarning');
        
        // Warning circle - red outline
        const warningCircle = this.add.circle(x, y, 80, 0xff0000, 0);
        warningCircle.setStrokeStyle(4, 0xff0000);
        warningCircle.setDepth(15);
        
        // Danger zone circle - semi-transparent red
        const dangerZone = this.add.circle(x, y, 80, 0xff0000, 0.2);
        dangerZone.setDepth(14);
        
        // Warning icon in center
        const warningText = this.add.text(x, y, '!', {
            fontFamily: 'Press Start 2P',
            fontSize: '48px',
            fill: '#ff0000'
        }).setOrigin(0.5).setDepth(16);
        
        this.bombCircles.push({ warning: warningCircle, zone: dangerZone, text: warningText, x: x, y: y });
        
        // Pulsing animation
        this.tweens.add({
            targets: [warningCircle, dangerZone],
            scaleX: 1.2,
            scaleY: 1.2,
            alpha: 0.8,
            duration: 300,
            yoyo: true,
            repeat: 5
        });
        
        // Blinking warning text
        this.tweens.add({
            targets: warningText,
            alpha: 0,
            duration: 200,
            yoyo: true,
            repeat: 9
        });
        
        // Explode after 2 seconds
        this.time.delayedCall(2000, () => {
            this.explodeBomb(x, y);
            warningCircle.destroy();
            dangerZone.destroy();
            warningText.destroy();
        });
    }
    
    explodeBomb(x, y) {
        this.playSound('bombExplode');
        
        // Explosion circle effect
        const explosionCircle = this.add.circle(x, y, 10, 0xff8800, 0.8);
        explosionCircle.setDepth(15);
        
        this.tweens.add({
            targets: explosionCircle,
            scaleX: 8,
            scaleY: 8,
            alpha: 0,
            duration: 500,
            onComplete: () => explosionCircle.destroy()
        });
        
        // Multiple explosion particles
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const particle = this.add.circle(
                x + Math.cos(angle) * 20,
                y + Math.sin(angle) * 20,
                8,
                0xff4400,
                0.8
            );
            particle.setDepth(15);
            
            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * 100,
                y: y + Math.sin(angle) * 100,
                alpha: 0,
                duration: 400,
                onComplete: () => particle.destroy()
            });
        }
        
        // Screen shake
        this.screenShake = 15;
        this.screenFlash(0xff8800, 150);
        
        // Check if player is in blast radius
        const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
        
        if (distance < 80) {
            if (!this.shield) {
                this.health -= 12;
                this.updateHealthDisplay();
                this.playSound('playerHit');
                this.screenFlash(0xff0000, 200);
                
                if (this.health <= 0) {
                    this.registry.set('currentScore', this.score);
                    this.scene.start('GameOver');
                }
            }
        }
    }
    
    spawnChainExplosion() {
        // Create 4-6 small explosions in sequence
        const numExplosions = Phaser.Math.Between(4, 6);
        
        for (let i = 0; i < numExplosions; i++) {
            this.time.delayedCall(i * 400, () => {
                const x = Phaser.Math.Between(150, 1130);
                const y = Phaser.Math.Between(100, 620);
                
                // Small warning (0.5 seconds)
                const smallWarning = this.add.circle(x, y, 40, 0xff4400, 0.3);
                smallWarning.setStrokeStyle(3, 0xff4400);
                smallWarning.setDepth(15);
                
                this.tweens.add({
                    targets: smallWarning,
                    scaleX: 1.3,
                    scaleY: 1.3,
                    duration: 150,
                    yoyo: true,
                    repeat: 1
                });
                
                // Quick beep
                this.playSound('bombWarning');
                
                // Explode after 0.5 seconds
                this.time.delayedCall(500, () => {
                    smallWarning.destroy();
                    this.createSmallExplosion(x, y);
                });
            });
        }
    }
    
    createSmallExplosion(x, y) {
        // Small explosion effect
        const explosionCircle = this.add.circle(x, y, 8, 0xff6600, 0.9);
        explosionCircle.setDepth(15);
        
        this.tweens.add({
            targets: explosionCircle,
            scaleX: 5,
            scaleY: 5,
            alpha: 0,
            duration: 300,
            onComplete: () => explosionCircle.destroy()
        });
        
        // Particles
        for (let i = 0; i < 4; i++) {
            const angle = (i / 4) * Math.PI * 2;
            const particle = this.add.circle(
                x + Math.cos(angle) * 10,
                y + Math.sin(angle) * 10,
                5,
                0xff8800,
                0.8
            );
            particle.setDepth(15);
            
            this.tweens.add({
                targets: particle,
                x: x + Math.cos(angle) * 50,
                y: y + Math.sin(angle) * 50,
                alpha: 0,
                duration: 250,
                onComplete: () => particle.destroy()
            });
        }
        
        // Small shake
        this.screenShake = 5;
        
        // Check if player is in small blast radius
        const distance = Phaser.Math.Distance.Between(this.player.x, this.player.y, x, y);
        
        if (distance < 40) {
            if (!this.shield) {
                this.health -= 5;
                this.updateHealthDisplay();
                this.playSound('playerHit');
                this.screenFlash(0xff6600, 100);
                
                if (this.health <= 0) {
                    this.registry.set('currentScore', this.score);
                    this.scene.start('GameOver');
                }
            }
        }
    }
    
    shoot() {
        const bulletType = this.rapidFire ? 'rapidbullet' : 'bullet';
        const bullet = this.physics.add.sprite(this.player.x + 50, this.player.y, bulletType);
        bullet.setScale(0.055);
        this.bullets.add(bullet);
        this.playSound('playerShoot');
    }
    
    spawnEnemy() {
        if (this.bossActive) return;
        
        const patterns = ['normal', 'zigzag', 'circle', 'wave', 'diagonal', 'spiral'];
        const pattern = Phaser.Utils.Array.GetRandom(patterns);
        const y = Phaser.Math.Between(50, 670);
        const enemy = this.physics.add.sprite(1300, y, 'enemy');
        enemy.setScale(0.088);
        enemy.pattern = pattern;
        enemy.startY = y;
        enemy.startTime = this.time.now;
        this.enemies.add(enemy);
    }
    
    spawnEnemyWave() {
        if (this.bossActive) return;
        
        const waveType = Phaser.Math.Between(1, 3);
        
        if (waveType === 1) {
            // Horizontal line
            for (let i = 0; i < 10; i++) {
                this.time.delayedCall(i * 200, () => {
                    const enemy = this.physics.add.sprite(1300, 100 + i * 55, 'enemy');
                    enemy.setScale(0.088);
                    enemy.pattern = 'normal';
                    this.enemies.add(enemy);
                });
            }
        } else if (waveType === 2) {
            // V formation
            for (let i = 0; i < 9; i++) {
                this.time.delayedCall(i * 150, () => {
                    const offset = Math.abs(4 - i) * 45;
                    const enemy = this.physics.add.sprite(1300 + i * 40, 360 - offset, 'enemy');
                    enemy.setScale(0.088);
                    enemy.pattern = 'zigzag';
                    this.enemies.add(enemy);
                });
            }
        } else {
            // Circle spawn
            for (let i = 0; i < 12; i++) {
                this.time.delayedCall(i * 100, () => {
                    const angle = (i / 12) * Math.PI * 2;
                    const enemy = this.physics.add.sprite(1300, 360 + Math.sin(angle) * 150, 'enemy');
                    enemy.setScale(0.088);
                    enemy.pattern = 'circle';
                    this.enemies.add(enemy);
                });
            }
        }
    }
    
    spawnRandomBoss() {
        if (this.bossActive || this.bosses.children.entries.length > 0) return;
        
        const bossTypes = ['boss1', 'boss2', 'boss3'];
        const bossType = Phaser.Utils.Array.GetRandom(bossTypes);
        
        this.bossActive = true;
        this.bossWarning.setText('BOSS INCOMING!');
        this.playSound('bossWarning');
        this.time.delayedCall(2000, () => {
            this.bossWarning.setText('');
            const boss = this.physics.add.sprite(1200, 360, bossType);
            boss.bossType = bossType;
            
            // جان باس بر اساس نوع و موج
            let baseHealth = bossType === 'boss1' ? 80 : bossType === 'boss2' ? 120 : 180;
            boss.health = baseHealth + Math.floor(this.waveNumber * 8);
            boss.movePhase = 0;
            boss.targetX = 900;
            boss.targetY = 360;
            
            if (bossType === 'boss1') {
                boss.setScale(0.165);
            } else if (bossType === 'boss2') {
                boss.setScale(0.198);
            } else if (bossType === 'boss3') {
                boss.setScale(0.242);
            }
            
            this.bosses.add(boss);
            this.startBossMusic();
        });
    }
    
    spawnPowerUp() {
        const types = ['rapid', 'shield'];
        const type = Phaser.Utils.Array.GetRandom(types);
        const y = Phaser.Math.Between(100, 620);
        const texture = type === 'rapid' ? 'powerup' : 'shield';
        const powerup = this.physics.add.sprite(1200, y, texture);
        powerup.setScale(0.11);
        powerup.powerType = type;
        this.powerUps.add(powerup);
    }
    
    spawnHealth() {
        if (this.health < this.maxHealth) {
            const y = Phaser.Math.Between(100, 620);
            const health = this.physics.add.sprite(1200, y, 'health');
            health.setScale(0.11);
            this.healthPacks.add(health);
        }
    }
    
    bossShoots(boss) {
        const bullet = this.physics.add.sprite(boss.x - 40, boss.y, 'enemybullet');
        bullet.setScale(0.066);
        bullet.speed = 5 + this.waveNumber * 0.5;
        this.bossBullets.add(bullet);
        this.playSound('enemyShoot');
    }
    
    bossMultiShoot(boss) {
        for (let i = -1; i <= 1; i++) {
            const bullet = this.physics.add.sprite(boss.x - 40, boss.y + i * 30, 'enemybullet');
            bullet.setScale(0.055);
            bullet.speed = 4 + this.waveNumber * 0.3;
            bullet.ySpeed = i * (1.5 + this.waveNumber * 0.1);
            this.bossBullets.add(bullet);
        }
    }
    
    bossCircleShoot(boss) {
        const bulletSpeed = 3 + this.waveNumber * 0.2;
        for (let i = 0; i < 8; i++) {
            const angle = (i / 8) * Math.PI * 2;
            const bullet = this.physics.add.sprite(boss.x, boss.y, 'enemybullet');
            bullet.setScale(0.044);
            bullet.speed = bulletSpeed * Math.cos(angle);
            bullet.ySpeed = bulletSpeed * Math.sin(angle);
            this.bossBullets.add(bullet);
        }
    }
    
    nextWave() {
        this.waveNumber++;
        this.waveText.setText('Wave: ' + this.waveNumber);
        
        if (this.waveNumber % 3 === 0) {
            this.spawnWaveBonus();
        }
    }
    
    spawnWaveBonus() {
        for (let i = 0; i < 3; i++) {
            this.time.delayedCall(i * 500, () => {
                this.spawnEnemy();
            });
        }
    }
    
    createExplosion(x, y, big = false) {
        const explosionType = big ? 'bigexplosion' : 'explosion';
        const explosion = this.physics.add.sprite(x, y, explosionType);
        explosion.setScale(big ? 0.03 : 0.02);
        this.explosions.add(explosion);
        
        if (big) {
            this.playSound('explosionBig');
        } else {
            this.playSound('explosionSmall');
        }
    }
    
    screenFlash(color, duration = 100) {
        const flash = this.add.rectangle(640, 360, 1280, 720, color, 0.6);
        flash.setDepth(20);
        
        this.tweens.add({
            targets: flash,
            alpha: 0,
            duration: duration,
            onComplete: () => flash.destroy()
        });
    }
    
    hitEnemy(bullet, enemy) {
        bullet.destroy();
        enemy.destroy();
        this.createExplosion(enemy.x, enemy.y);
        this.score += 15;
        this.killCount++;
        this.scoreText.setText('Score: ' + this.score);
        
        if (this.killCount % 12 === 0 && this.health < 120) {
            this.spawnHealth();
        }
    }
    
    hitBoss(bullet, boss) {
        if (!boss || !boss.active) return;
        
        bullet.destroy();
        boss.health--;
        boss.setTint(0xff0000);
        this.time.delayedCall(100, () => {
            if (boss && boss.active) boss.clearTint();
        });
        
        if (boss.health <= 0) {
            const bossX = boss.x;
            const bossY = boss.y;
            const bossType = boss.bossType;
            
            boss.destroy();
            this.bossActive = false;
            this.bossesDefeated++;
            
            this.stopBossMusic();
            
            this.screenShake = 20;
            this.screenFlash(0xffffff, 200);
            this.createExplosion(bossX, bossY, true);
            
            const points = bossType === 'boss1' ? 200 : bossType === 'boss2' ? 300 : 400;
            this.score += points;
            this.scoreText.setText('Score: ' + this.score);
            
            this.bossWarning.setText('BOSS DEFEATED!');
            this.bossWarning.setColor('#00ff00');
            this.time.delayedCall(2000, () => {
                this.bossWarning.setText('');
                this.bossWarning.setColor('#ff0000');
            });
        }
    }
    
    collectPowerUp(player, powerup) {
        powerup.destroy();
        this.playSound('powerupCollect');
        this.screenFlash(0x00ff00, 100);
        
        if (powerup.powerType === 'rapid') {
            this.rapidFire = true;
            this.powerText.setText('RAPID FIRE!');
            this.time.delayedCall(7000, () => {
                this.rapidFire = false;
                this.powerText.setText('');
            });
        } else if (powerup.powerType === 'shield') {
            this.shield = true;
            this.player.setTint(0x00ffff);
            this.powerText.setText('SHIELD ACTIVE!');
            this.time.delayedCall(10000, () => {
                this.shield = false;
                this.player.clearTint();
                this.powerText.setText('');
                this.playSound('shieldEnd');
            });
        }
    }
    
    collectHealth(player, health) {
        health.destroy();
        this.playSound('powerupCollect');
        this.health = Math.min(this.maxHealth, this.health + 30);
        this.updateHealthDisplay();
        this.powerText.setText('+30 HEALTH!');
        this.screenFlash(0x00ff00, 100);
        this.time.delayedCall(2000, () => this.powerText.setText(''));
    }
    
    updateHealthDisplay() {
        this.healthText.setText('Health: ' + this.health);
        const healthPercent = this.health / this.maxHealth;
        this.healthBar.width = 200 * healthPercent;
        
        if (healthPercent > 0.6) {
            this.healthBar.setFillStyle(0x00ff00);
        } else if (healthPercent > 0.3) {
            this.healthBar.setFillStyle(0xffff00);
        } else {
            this.healthBar.setFillStyle(0xff0000);
        }
    }
    
    hitBossPlayer(player, boss) {
        if (!boss || !boss.active) return;
        if (this.shield) {
            this.createExplosion(boss.x, boss.y);
            boss.targetY = Phaser.Math.Between(150, 570);
            return;
        }
        
        this.createExplosion(player.x, player.y);
        this.playSound('playerHit');
        this.screenShake = 15;
        this.screenFlash(0xff0000, 200);
        this.health -= 15;
        this.updateHealthDisplay();
        
        boss.targetY = Phaser.Math.Between(150, 570);
        boss.x += 50;
        
        if (this.health <= 0) {
            this.registry.set('currentScore', this.score);
            this.scene.start('GameOver');
        }
    }
    
    hitPlayer(player, enemy) {
        if (this.shield) {
            enemy.destroy();
            this.createExplosion(enemy.x, enemy.y);
            return;
        }
        
        enemy.destroy();
        this.createExplosion(player.x, player.y);
        this.playSound('playerHit');
        this.screenShake = 10;
        this.screenFlash(0xff0000, 150);
        this.health -= 6;
        this.updateHealthDisplay();
        
        if (this.health <= 0) {
            this.registry.set('currentScore', this.score);
            this.scene.start('GameOver');
        }
    }
}