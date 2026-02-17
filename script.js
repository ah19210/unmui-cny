/**
 * Unmui 新年贺卡 - 交互脚本
 * 针对 Pixel 9A 优化
 */

// ===== 配置 =====
const CONFIG = {
    // 烟花配置（手机优化）
    fireworks: {
        particleCount: 30,      // 减少粒子数量
        spread: 70,
        colors: ['#FFD700', '#FF6B6B', '#FF69B4', '#00FF00', '#FF4500', '#FF1493']
    },
    // 红包雨配置
    redPackets: {
        maxCount: 15,           // 最大同时显示数量
        duration: 5000          // 持续时间
    }
};

// ===== 烟花系统 =====
class FireworkSystem {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.particles = [];
        this.isRunning = false;
        this.resize();
        
        // 监听窗口大小变化
        window.addEventListener('resize', () => this.resize());
    }
    
    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }
    
    createParticle(x, y, color) {
        const angle = Math.random() * Math.PI * 2;
        const speed = Math.random() * 4 + 2;
        
        return {
            x: x,
            y: y,
            vx: Math.cos(angle) * speed,
            vy: Math.sin(angle) * speed,
            color: color,
            alpha: 1,
            size: Math.random() * 3 + 1,
            decay: Math.random() * 0.02 + 0.015
        };
    }
    
    launch(centerX, centerY) {
        const color = CONFIG.fireworks.colors[Math.floor(Math.random() * CONFIG.fireworks.colors.length)];
        
        for (let i = 0; i < CONFIG.fireworks.particleCount; i++) {
            this.particles.push(this.createParticle(centerX, centerY, color));
        }
    }
    
    update() {
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        for (let i = this.particles.length - 1; i >= 0; i--) {
            const p = this.particles[i];
            
            // 更新位置
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.05; // 重力
            p.alpha -= p.decay;
            
            // 绘制粒子
            if (p.alpha > 0) {
                this.ctx.save();
                this.ctx.globalAlpha = p.alpha;
                this.ctx.fillStyle = p.color;
                this.ctx.beginPath();
                this.ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                this.ctx.fill();
                this.ctx.restore();
            } else {
                this.particles.splice(i, 1);
            }
        }
        
        if (this.isRunning || this.particles.length > 0) {
            requestAnimationFrame(() => this.update());
        }
    }
    
    start() {
        this.isRunning = true;
        this.update();
        
        // 发射多个烟花
        const launchRandom = () => {
            if (!this.isRunning) return;
            
            const x = Math.random() * this.canvas.width * 0.8 + this.canvas.width * 0.1;
            const y = Math.random() * this.canvas.height * 0.5 + this.canvas.height * 0.1;
            this.launch(x, y);
        };
        
        // 初始发射
        launchRandom();
        launchRandom();
        
        // 持续发射
        const interval = setInterval(() => {
            if (this.isRunning) {
                launchRandom();
            } else {
                clearInterval(interval);
            }
        }, 300);
        
        // 3秒后停止
        setTimeout(() => {
            this.isRunning = false;
            clearInterval(interval);
        }, 3000);
    }
}

// ===== 红包雨系统 =====
class RedPacketRain {
    constructor(container) {
        this.container = container;
        this.packets = [];
        this.isRunning = false;
    }
    
    createPacket() {
        const packet = document.createElement('div');
        packet.className = 'red-packet';
        packet.textContent = '🧧';
        packet.style.left = Math.random() * 90 + 5 + '%';
        packet.style.animationDuration = (Math.random() * 2 + 2) + 's';
        
        // 点击事件
        packet.addEventListener('click', () => {
            this.collectPacket(packet);
        });
        
        // 触摸事件
        packet.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.collectPacket(packet);
        });
        
        this.container.appendChild(packet);
        
        // 动画结束后移除
        packet.addEventListener('animationend', () => {
            if (packet.parentNode) {
                packet.remove();
            }
        });
        
        return packet;
    }
    
    collectPacket(packet) {
        // 添加收集动画
        packet.style.transform = 'scale(1.5)';
        packet.style.opacity = '0';
        
        // 显示收集效果
        this.showCollectEffect(packet);
        
        setTimeout(() => {
            if (packet.parentNode) {
                packet.remove();
            }
        }, 200);
    }
    
    showCollectEffect(packet) {
        const effect = document.createElement('div');
        effect.style.cssText = `
            position: fixed;
            left: ${packet.getBoundingClientRect().left}px;
            top: ${packet.getBoundingClientRect().top}px;
            font-size: 1.5rem;
            pointer-events: none;
            animation: collectPop 0.5s ease-out forwards;
            z-index: 1000;
        `;
        effect.textContent = '+88 💰';
        document.body.appendChild(effect);
        
        setTimeout(() => effect.remove(), 500);
    }
    
    start() {
        this.isRunning = true;
        let count = 0;
        const maxCount = 25;
        
        const createPackets = () => {
            if (!this.isRunning || count >= maxCount) return;
            
            // 控制同时显示的数量
            const currentPackets = this.container.querySelectorAll('.red-packet').length;
            if (currentPackets < CONFIG.redPackets.maxCount) {
                this.createPacket();
                count++;
            }
            
            setTimeout(createPackets, Math.random() * 200 + 100);
        };
        
        createPackets();
        
        // 停止创建新红包
        setTimeout(() => {
            this.isRunning = false;
        }, CONFIG.redPackets.duration);
    }
}

// ===== 祝福语系统 =====
const BLESSINGS = [
    '🐴 马到功成！\n願你新一年事事順利，心想事成！',
    '💰 馬上有錢！\n財源滾滾嚟，荷包漲卜卜！',
    '🌸 健康平安喜樂！\n身體健康，開心每一天！',
    '❤️ 愛情甜蜜！\n同馬馬永遠甜蜜蜜！',
    '🎉 萬事如意！\n所有願望都實現！',
    '✨ 龍馬精神！\n精神飽滿，活力十足！',
    '🌈 步步高升！\n事業學業都進步！',
    '💝 心想事成！\n所有夢想都成真！',
    '🌟 吉星高照！\n好運連連，福氣滿滿！',
    '🧧 恭喜發財！\n紅包收到手軟！'
];

class BlessingSystem {
    constructor(modal) {
        this.modal = modal;
        this.blessingText = document.getElementById('random-blessing');
        this.closeBtn = modal.querySelector('.close-btn');
        
        this.setupEvents();
    }
    
    setupEvents() {
        this.closeBtn.addEventListener('click', () => this.hide());
        this.modal.addEventListener('click', (e) => {
            if (e.target === this.modal) {
                this.hide();
            }
        });
    }
    
    show() {
        const blessing = BLESSINGS[Math.floor(Math.random() * BLESSINGS.length)];
        this.blessingText.innerHTML = blessing.replace(/\n/g, '<br>');
        this.modal.classList.add('active');
    }
    
    hide() {
        this.modal.classList.remove('active');
    }
}

// ===== 初始化 =====
document.addEventListener('DOMContentLoaded', () => {
    // 初始化系统
    const fireworkCanvas = document.getElementById('fireworks');
    const redPacketContainer = document.getElementById('red-packet-rain');
    const blessingModal = document.getElementById('blessing-modal');
    
    const fireworkSystem = new FireworkSystem(fireworkCanvas);
    const redPacketRain = new RedPacketRain(redPacketContainer);
    const blessingSystem = new BlessingSystem(blessingModal);
    
    // 按钮事件
    const fireworkBtn = document.getElementById('firework-btn');
    const redPacketBtn = document.getElementById('red-packet-btn');
    const blessingBtn = document.getElementById('blessing-btn');
    
    // 放烟花
    fireworkBtn.addEventListener('click', () => {
        fireworkSystem.start();
    });
    
    // 抢红包
    redPacketBtn.addEventListener('click', () => {
        redPacketRain.start();
    });
    
    // 收祝福
    blessingBtn.addEventListener('click', () => {
        blessingSystem.show();
    });
    
    // 页面加载时自动放一次烟花
    setTimeout(() => {
        fireworkSystem.start();
    }, 1000);
    
    // 添加收集动画样式
    const style = document.createElement('style');
    style.textContent = `
        @keyframes collectPop {
            0% {
                transform: scale(1) translateY(0);
                opacity: 1;
            }
            100% {
                transform: scale(1.5) translateY(-30px);
                opacity: 0;
            }
        }
    `;
    document.head.appendChild(style);
    
    // 触摸反馈
    const buttons = document.querySelectorAll('.magic-btn');
    buttons.forEach(btn => {
        btn.addEventListener('touchstart', () => {
            btn.style.transform = 'scale(0.95)';
        });
        btn.addEventListener('touchend', () => {
            btn.style.transform = '';
        });
    });
    
    // 防止双击缩放
    document.addEventListener('dblclick', (e) => {
        e.preventDefault();
    }, { passive: false });
    
    console.log('🧧 Unmui 新年贺卡已加载！祝新年快乐！');
});
