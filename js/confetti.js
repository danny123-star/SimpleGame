(function (global) {
  'use strict';

  const DEFAULT_COLORS = [
    '#00f0ff',
    '#ff2e93',
    '#3dff9a',
    '#ffb833',
    '#b56bff',
    '#ffffff',
  ];

  function createConfettiEngine(canvas) {
    if (!canvas) {
      return { burst: function () {}, clear: function () {} };
    }

    const ctx = canvas.getContext('2d');
    let particles = [];
    let rafId = null;
    let width = 0;
    let height = 0;

    function resize() {
      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      width = global.innerWidth;
      height = global.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = width + 'px';
      canvas.style.height = height + 'px';
      if (ctx) {
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }
    }

    resize();
    global.addEventListener('resize', resize);

    function prefersReducedMotion() {
      return (
        typeof global.matchMedia === 'function' &&
        global.matchMedia('(prefers-reduced-motion: reduce)').matches
      );
    }

    function spawnCluster(originX, originY, count, spreadAngle, baseAngle, colors) {
      for (let i = 0; i < count; i += 1) {
        const angle = baseAngle + (Math.random() - 0.5) * spreadAngle;
        const speed = 5 + Math.random() * 10;
        const shape = Math.random() < 0.72 ? 'rect' : 'circle';
        particles.push({
          x: originX,
          y: originY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - (2 + Math.random() * 3),
          size: 5 + Math.random() * 6,
          aspect: 0.45 + Math.random() * 0.5,
          color: colors[Math.floor(Math.random() * colors.length)],
          rotation: Math.random() * Math.PI * 2,
          rotationSpeed: (Math.random() - 0.5) * 0.28,
          gravity: 0.22 + Math.random() * 0.08,
          drag: 0.985,
          alpha: 1,
          decay: 0.008 + Math.random() * 0.007,
          shape: shape,
        });
      }
    }

    function tick() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      for (let i = particles.length - 1; i >= 0; i -= 1) {
        const p = particles[i];
        p.vx *= p.drag;
        p.vy = p.vy * p.drag + p.gravity;
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.rotationSpeed;
        p.alpha -= p.decay;

        if (p.alpha <= 0 || p.y > height + 40) {
          particles.splice(i, 1);
          continue;
        }

        ctx.save();
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.shadowColor = p.color;
        ctx.shadowBlur = 8;

        if (p.shape === 'circle') {
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 0.45, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillRect(-p.size / 2, (-p.size * p.aspect) / 2, p.size, p.size * p.aspect);
        }
        ctx.restore();
      }

      if (particles.length > 0) {
        rafId = global.requestAnimationFrame(tick);
      } else {
        rafId = null;
        ctx.clearRect(0, 0, width, height);
      }
    }

    function burst(options) {
      if (!ctx || prefersReducedMotion()) return;
      resize();
      const opts = options || {};
      const colors = opts.colors || DEFAULT_COLORS;
      const total = opts.count || 110;
      const half = Math.floor(total / 2);

      spawnCluster(width * 0.25, height * 0.42, half, Math.PI * 0.65, -Math.PI * 0.35, colors);
      spawnCluster(width * 0.75, height * 0.42, total - half, Math.PI * 0.65, -Math.PI * 0.65, colors);

      if (!rafId) {
        rafId = global.requestAnimationFrame(tick);
      }
    }

    function clear() {
      particles = [];
      if (rafId) {
        global.cancelAnimationFrame(rafId);
        rafId = null;
      }
      if (ctx) {
        ctx.clearRect(0, 0, width, height);
      }
    }

    return { burst, clear };
  }

  global.TicTacToe = global.TicTacToe || {};
  global.TicTacToe.createConfettiEngine = createConfettiEngine;
})(window);
