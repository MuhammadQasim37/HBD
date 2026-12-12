interface BackdropStar {
  x: number;
  y: number;
  r: number;
  alpha: number;
  twinkle: number;
  depth: number;
  isGold: boolean;
}

interface Meteor {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  decay: number;
  color: string;
  size: number;
  gravity: number;
  kind: 'spark' | 'confetti';
  rot: number;
  rotSpeed: number;
}

interface SkyLantern {
  x: number;
  y: number;
  vy: number;
  sway: number;
  text: string;
  scale: number;
}

const SPARK_COLORS = ['#F5D076', '#FFF6C3', '#E8A598', '#FAF8F5', '#D4A238'];
const CONFETTI_COLORS = ['#F5D076', '#E8A598', '#FAF8F5', '#C89B3C', '#F4C2C2'];
const LANTERN_FONT = '500 11px "Plus Jakarta Sans Variable", system-ui, sans-serif';

/**
 * Full-screen canvas: parallax starfield, shooting stars, silk lanterns,
 * fireworks and confetti. Pauses itself while the tab is hidden.
 */
export class ObservatoryEngine {
  width = 0;
  height = 0;

  private readonly ctx: CanvasRenderingContext2D;
  private readonly stars: BackdropStar[] = [];
  private readonly meteors: Meteor[] = [];
  private readonly particles: Particle[] = [];
  private readonly lanterns: SkyLantern[] = [];
  private readonly timers: number[] = [];
  private frame = 0;
  private pointerX = 0;
  private pointerY = 0;

  constructor(
    private readonly canvas: HTMLCanvasElement,
    private readonly reducedMotion: boolean,
  ) {
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Canvas 2D context is not available');
    this.ctx = context;
    this.resize();

    const count = Math.round(Math.min(130, Math.max(55, (this.width * this.height) / 7000)));
    for (let i = 0; i < count; i++) {
      this.stars.push({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: Math.random() * 1.7 + 0.4,
        alpha: Math.random() * 0.8 + 0.2,
        twinkle: (Math.random() * 0.015 + 0.004) * (Math.random() > 0.5 ? 1 : -1),
        depth: Math.random() * 0.8 + 0.2,
        isGold: Math.random() > 0.42,
      });
    }
  }

  start(): void {
    this.timers.push(
      window.setInterval(() => {
        if (document.hidden || this.reducedMotion || Math.random() < 0.3) return;
        this.meteors.push({
          x: Math.random() * this.width * 0.85,
          y: Math.random() * this.height * 0.32,
          vx: Math.random() * 10 + 7,
          vy: Math.random() * 4.5 + 2.5,
          alpha: 1,
        });
      }, 4000),
      window.setTimeout(() => this.lantern('Dec 25th ✨'), 900),
      window.setTimeout(() => this.lantern('Make a Wish'), 2600),
    );
    this.loop();
  }

  destroy(): void {
    cancelAnimationFrame(this.frame);
    this.timers.forEach((id) => {
      window.clearInterval(id);
      window.clearTimeout(id);
    });
  }

  resize(): void {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.width = window.innerWidth;
    this.height = window.innerHeight;
    this.canvas.width = this.width * dpr;
    this.canvas.height = this.height * dpr;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  setPointer(clientX: number, clientY: number): void {
    this.pointerX = (clientX / Math.max(1, this.width) - 0.5) * 24;
    this.pointerY = (clientY / Math.max(1, this.height) - 0.5) * 24;
  }

  firework(x: number, y: number, count = 44): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.22;
      const speed = Math.random() * 4.5 + 1.5;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        alpha: 1,
        decay: Math.random() * 0.015 + 0.012,
        color: SPARK_COLORS[Math.floor(Math.random() * SPARK_COLORS.length)] ?? '#F5D076',
        size: Math.random() * 2.6 + 1.1,
        gravity: 0.045,
        kind: 'spark',
        rot: 0,
        rotSpeed: 0,
      });
    }
  }

  confetti(): void {
    for (let i = 0; i < 120; i++) {
      this.particles.push({
        x: this.width * 0.5 + (Math.random() - 0.5) * Math.min(340, this.width * 0.8),
        y: this.height * 0.45,
        vx: (Math.random() - 0.5) * 10,
        vy: -(Math.random() * 8.5 + 3.5),
        alpha: 1,
        decay: 0.007,
        color: CONFETTI_COLORS[Math.floor(Math.random() * CONFETTI_COLORS.length)] ?? '#F5D076',
        size: Math.random() * 6 + 4,
        gravity: 0.15,
        kind: 'confetti',
        rot: Math.random() * 360,
        rotSpeed: (Math.random() - 0.5) * 10,
      });
    }
  }

  lantern(text: string): void {
    this.lanterns.push({
      x: this.width * (0.18 + Math.random() * 0.64),
      y: this.height + 40,
      vy: -(Math.random() * 0.85 + 0.7),
      sway: Math.random() * Math.PI * 2,
      text,
      scale: Math.random() * 0.2 + 0.82,
    });
  }

  private loop = (): void => {
    if (!document.hidden) this.draw();
    this.frame = requestAnimationFrame(this.loop);
  };

  private draw(): void {
    const { ctx, width, height } = this;
    ctx.clearRect(0, 0, width, height);

    for (const s of this.stars) {
      if (!this.reducedMotion) {
        s.alpha += s.twinkle;
        if (s.alpha > 1 || s.alpha < 0.15) s.twinkle *= -1;
      }
      const drawX = (s.x + this.pointerX * s.depth + width) % width;
      const drawY = (s.y + this.pointerY * s.depth + height) % height;
      ctx.beginPath();
      ctx.arc(drawX, drawY, s.r, 0, Math.PI * 2);
      ctx.fillStyle = s.isGold
        ? `rgba(245, 208, 118, ${Math.max(0.1, s.alpha)})`
        : `rgba(250, 248, 245, ${Math.max(0.1, s.alpha * 0.82)})`;
      ctx.fill();
    }

    for (let i = this.meteors.length - 1; i >= 0; i--) {
      const m = this.meteors[i];
      if (!m) continue;
      m.x += m.vx;
      m.y += m.vy;
      m.alpha -= 0.022;
      if (m.alpha <= 0) {
        this.meteors.splice(i, 1);
        continue;
      }
      const tailX = m.x - m.vx * 6;
      const tailY = m.y - m.vy * 6;
      const gradient = ctx.createLinearGradient(m.x, m.y, tailX, tailY);
      gradient.addColorStop(0, `rgba(255, 246, 195, ${m.alpha})`);
      gradient.addColorStop(1, 'rgba(245, 208, 118, 0)');
      ctx.strokeStyle = gradient;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(m.x, m.y);
      ctx.lineTo(tailX, tailY);
      ctx.stroke();
    }

    for (let i = this.lanterns.length - 1; i >= 0; i--) {
      const l = this.lanterns[i];
      if (!l) continue;
      l.y += l.vy;
      l.sway += 0.018;
      const lx = Math.min(width - 75, Math.max(75, l.x + Math.sin(l.sway) * 18));
      this.drawLantern(l, lx);
      if (l.y < -80) this.lanterns.splice(i, 1);
    }

    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      if (!p) continue;
      p.x += p.vx;
      p.y += p.vy;
      p.vy += p.gravity;
      p.alpha -= p.decay;
      if (p.alpha <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      ctx.save();
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      if (p.kind === 'confetti') {
        p.rot += p.rotSpeed;
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rot * Math.PI) / 180);
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  private drawLantern(l: SkyLantern, x: number): void {
    const { ctx } = this;
    ctx.save();
    ctx.translate(x, l.y);
    ctx.scale(l.scale, l.scale);

    const glow = ctx.createRadialGradient(0, 0, 3, 0, 0, 46);
    glow.addColorStop(0, 'rgba(255, 243, 176, 0.55)');
    glow.addColorStop(0.55, 'rgba(245, 180, 75, 0.16)');
    glow.addColorStop(1, 'rgba(245, 180, 75, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(0, 0, 46, 0, Math.PI * 2);
    ctx.fill();

    const silk = ctx.createLinearGradient(0, -22, 0, 20);
    silk.addColorStop(0, '#D97706');
    silk.addColorStop(0.5, '#FDE68A');
    silk.addColorStop(1, '#B45309');
    ctx.fillStyle = silk;
    ctx.beginPath();
    ctx.roundRect(-13, -22, 26, 36, 6);
    ctx.fill();

    ctx.fillStyle = '#FFFBEB';
    ctx.beginPath();
    ctx.arc(0, 4, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.font = LANTERN_FONT;
    ctx.fillStyle = 'rgba(250, 248, 245, 0.88)';
    ctx.textAlign = 'center';
    ctx.fillText(l.text, 0, 30, 140);
    ctx.restore();
  }
}
