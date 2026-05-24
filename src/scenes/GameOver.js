export class GameOver extends Phaser.Scene {
    constructor() {
        super('GameOver');
    }

    preload() {
        this.load.image('background', 'assets/space.png');
        this.load.image('b1', 'assets/b1.png');
        this.load.image('b2', 'assets/b2.png');
        this.load.image('b3', 'assets/b3.png');
        this.load.spritesheet('ship', 'assets/spaceship.png', { frameWidth: 176, frameHeight: 96 });
        this.load.image('explosion', 'assets/explosion.png');
        this.load.image('bigexplosion', 'assets/bigexplosion.png');
        this.load.image('logo', 'assets/logo.png');
    }

    create() {
        const backgrounds = ['background', 'b1', 'b2', 'b3'];
        const randomBg = Phaser.Utils.Array.GetRandom(backgrounds);
        this.background = this.add.tileSprite(640, 360, 1280, 720, randomBg);
        
        const currentScore = this.registry.get('currentScore') || 0;
        const bestScore = localStorage.getItem('bestScore') || 0;
        const isNewRecord = currentScore > bestScore;
        
        if (isNewRecord) {
            localStorage.setItem('bestScore', currentScore);
        }
        
        const ship = this.add.sprite(640, 280, 'ship').setScale(0.4).setAlpha(0.3).setTint(0xff0000);
        
        for (let i = 0; i < 5; i++) {
            this.time.delayedCall(i * 200, () => {
                const exp = this.add.sprite(
                    640 + Phaser.Math.Between(-50, 50),
                    280 + Phaser.Math.Between(-50, 50),
                    i % 2 === 0 ? 'explosion' : 'bigexplosion'
                ).setScale(0.05);
                
                this.tweens.add({
                    targets: exp,
                    scaleX: 0.15,
                    scaleY: 0.15,
                    alpha: 0,
                    duration: 800,
                    onComplete: () => exp.destroy()
                });
            });
        }
        
        this.add.text(640, 120, 'GAME', {
            fontFamily: 'Press Start 2P',
            fontSize: '64px',
            fill: '#ff0000',
            stroke: '#880000',
            strokeThickness: 6
        }).setOrigin(0.5);
        
        this.add.text(640, 180, 'OVER', {
            fontFamily: 'Press Start 2P',
            fontSize: '64px',
            fill: '#ff0000',
            stroke: '#880000',
            strokeThickness: 6
        }).setOrigin(0.5);
        
        const scoreBox = this.add.rectangle(640, 400, 500, 180, 0x000000, 0.7);
        scoreBox.setStrokeStyle(4, 0xff0000);
        
        this.add.text(640, 350, 'SCORE', {
            fontFamily: 'Press Start 2P',
            fontSize: '20px',
            fill: '#888888'
        }).setOrigin(0.5);
        
        this.add.text(640, 390, currentScore.toString(), {
            fontFamily: 'Press Start 2P',
            fontSize: '48px',
            fill: '#ffffff'
        }).setOrigin(0.5);
        
        if (isNewRecord) {
            const newRecord = this.add.text(640, 440, 'NEW RECORD!', {
                fontFamily: 'Press Start 2P',
                fontSize: '20px',
                fill: '#ffff00'
            }).setOrigin(0.5);
            
            this.tweens.add({
                targets: newRecord,
                scaleX: 1.1,
                scaleY: 1.1,
                duration: 500,
                yoyo: true,
                repeat: -1
            });
        } else {
            this.add.text(640, 440, 'BEST: ' + bestScore, {
                fontFamily: 'Press Start 2P',
                fontSize: '20px',
                fill: '#ffff00'
            }).setOrigin(0.5);
        }
        
        this.restartText = this.add.text(640, 550, 'PRESS SPACE', {
            fontFamily: 'Press Start 2P',
            fontSize: '28px',
            fill: '#00ff00'
        }).setOrigin(0.5);
        
        this.tweens.add({
            targets: this.restartText,
            alpha: 0.2,
            duration: 600,
            yoyo: true,
            repeat: -1
        });
        
        this.add.text(640, 620, 'TO RESTART', {
            fontFamily: 'Press Start 2P',
            fontSize: '16px',
            fill: '#888888'
        }).setOrigin(0.5);
        
        this.add.image(1200, 50, 'logo').setScale(0.15).setDepth(100);
        
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    }

    update() {
        this.background.tilePositionX += 0.5;
        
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
