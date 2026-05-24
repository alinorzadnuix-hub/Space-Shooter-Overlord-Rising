export class Intro extends Phaser.Scene {
    constructor() {
        super('Intro');
    }

    preload() {
        this.load.video('introVideo', 'assets/Space_Shooter.mp4');
        this.load.image('logo', 'assets/logo.png');
    }

    create() {
        this.add.rectangle(640, 360, 1280, 720, 0x000000);
        
        const video = this.add.video(640, 360, 'introVideo');
        video.setOrigin(0.5);
        
        video.on('created', () => {
            const videoWidth = video.width;
            const videoHeight = video.height;
            
            const scaleX = 1280 / videoWidth;
            const scaleY = 720 / videoHeight;
            const scale = Math.min(scaleX, scaleY);
            
            video.setScale(scale);
        });
        
        video.play();
        
        video.once('complete', () => {
            this.scene.start('Menu');
        });
        
        this.time.delayedCall(100, () => {
            const logo = this.add.image(1200, 50, 'logo').setScale(0.15).setDepth(100);
        });
        
        const skipText = this.add.text(640, 680, 'Press SPACE to skip', {
            fontFamily: 'Press Start 2P',
            fontSize: '14px',
            fill: '#888888'
        }).setOrigin(0.5, 1).setAlpha(0.7).setDepth(100);
        
        this.tweens.add({
            targets: skipText,
            alpha: 0.3,
            duration: 800,
            yoyo: true,
            repeat: -1
        });
        
        this.spaceKey = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
        this.input.on('pointerdown', () => {
            video.stop();
            this.scene.start('Menu');
        });
    }

    update() {
        if (Phaser.Input.Keyboard.JustDown(this.spaceKey)) {
            this.scene.start('Menu');
        }
    }
}
