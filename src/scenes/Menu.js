export class Menu extends Phaser.Scene {
    constructor() {
        super('Menu');
    }

    preload() {
        this.load.image('background', 'assets/space.png');
        this.load.image('b1', 'assets/b1.png');
        this.load.image('b2', 'assets/b2.png');
        this.load.image('b3', 'assets/b3.png');
        this.load.spritesheet('ship', 'assets/spaceship.png', { frameWidth: 176, frameHeight: 96 });
        this.load.image('enemy', 'assets/enemy.png');
        this.load.image('boss1', 'assets/boss1.png');
        this.load.image('bullet', 'assets/bullet.png');
        this.load.image('powerup', 'assets/powerup.png');
        this.load.image('shield', 'assets/shield.png');
        this.load.image('logo', 'assets/logo.png');
    }

    create() {
        const backgrounds = ['background', 'b1', 'b2', 'b3'];
        const randomBg = Phaser.Utils.Array.GetRandom(backgrounds);
        this.background = this.add.tileSprite(640, 360, 1280, 720, randomBg);
        
        const ship = this.add.sprite(640, 250, 'ship').setScale(0.5);
        ship.anims.create({
            key: 'fly',
            frames: this.anims.generateFrameNumbers('ship', { start: 0, end: 2 }),
            frameRate: 10,
            repeat: -1
        });
        ship.play('fly');
        
        this.tweens.add({
            targets: ship,
            y: 230,
            duration: 1500,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        this.add.text(640, 140, 'SPACE', {
            fontFamily: 'Press Start 2P',
            fontSize: '72px',
            fill: '#00ffff',
            stroke: '#0088ff',
            strokeThickness: 8
        }).setOrigin(0.5);
        
        this.add.text(640, 200, 'SHOOTER', {
            fontFamily: 'Press Start 2P',
            fontSize: '72px',
            fill: '#ff00ff',
            stroke: '#ff0088',
            strokeThickness: 8
        }).setOrigin(0.5);
        
        for (let i = 0; i < 3; i++) {
            const enemy = this.add.sprite(400 + i * 200, 350, 'enemy').setScale(0.12).setAlpha(0.6);
            this.tweens.add({
                targets: enemy,
                x: enemy.x + 20,
                duration: 2000 + i * 500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        }
        
        const boss = this.add.sprite(1000, 350, 'boss1').setScale(0.2).setAlpha(0.5);
        this.tweens.add({
            targets: boss,
            y: 330,
            duration: 2000,
            yoyo: true,
            repeat: -1,
            ease: 'Sine.easeInOut'
        });
        
        const powerup1 = this.add.sprite(300, 500, 'powerup').setScale(0.15);
        const powerup2 = this.add.sprite(980, 500, 'shield').setScale(0.15);
        
        [powerup1, powerup2].forEach(p => {
            p.rotation = 0;
            this.tweens.add({
                targets: p,
                rotation: Math.PI * 2,
                duration: 3000,
                repeat: -1
            });
            this.tweens.add({
                targets: p,
                y: p.y - 20,
                duration: 1500,
                yoyo: true,
                repeat: -1,
                ease: 'Sine.easeInOut'
            });
        });
        
        const bestScore = localStorage.getItem('bestScore') || 0;
        this.add.text(640, 450, 'BEST: ' + bestScore, {
            fontFamily: 'Press Start 2P',
            fontSize: '28px',
            fill: '#ffff00'
        }).setOrigin(0.5);
        
        this.startText = this.add.text(640, 550, 'PRESS SPACE', {
            fontFamily: 'Press Start 2P',
            fontSize: '32px',
            fill: '#00ff00'
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: this.startText,
            alpha: 0.2,
            duration: 600,
            yoyo: true,
            repeat: -1
        });
        
        this.add.text(640, 620, '← → ↑ ↓  MOVE     SPACE  SHOOT', {
            fontFamily: 'Press Start 2P',
            fontSize: '14px',
            fill: '#888888'
        }).setOrigin(0.5);
        
        this.add.image(1200, 50, 'logo').setScale(0.15).setDepth(100);
        
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        this.background.tilePositionX += 1;
        
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            const music = this.sound.get('gameMusic');
            if (music) {
                music.stop();
                this.sound.remove(music);
            }
            this.scene.start('Start');
        }
    }
}
