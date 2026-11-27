(function () {
    "use strict";

    const canvas = document.getElementById("background");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = ["#ffc2da", "#ffd7e7", "#ffe9f2", "#cfe3ff", "#e6d9ff"];
    const petals = [];
    const INTERACTION_RADIUS = 160;

    let width = 0;
    let height = 0;
    let dpr = 1;
    let frameId = null;
    let lastTime = 0;

    let pointerX = -9999;
    let pointerY = -9999;
    let lastPointerX = null;
    let lastPointerY = null;
    let lastPointerTime = 0;
    let pointerVX = 0;
    let pointerVY = 0;
    let pointerActive = false;
    let pointerGlow = 0;
    let auraX = 0;
    let auraY = 0;

    function createPetal(initial) {
        const size = 6 + Math.random() * 7;
        return {
            x: Math.random() * width,
            y: initial ? Math.random() * height : -30 - Math.random() * height * 0.4,
            size: size,
            speedY: 10 + Math.random() * 22,
            speedX: -7 + Math.random() * 14,
            vx: 0,
            vy: 0,
            phase: Math.random() * Math.PI * 2,
            swaySpeed: 0.35 + Math.random() * 0.55,
            swayAmp: 9 + Math.random() * 20,
            rotation: Math.random() * Math.PI * 2,
            rotationSpeed: (Math.random() - 0.5) * 0.9,
            color: palette[Math.floor(Math.random() * palette.length)],
            alpha: 0.3 + Math.random() * 0.38,
            depth: 0.45 + Math.random() * 0.55,
        };
    }

    function resize() {
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.floor(width * dpr);
        canvas.height = Math.floor(height * dpr);
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        petals.length = 0;
        const count = Math.min(48, Math.max(16, Math.round((width * height) / 42000)));
        for (let i = 0; i < count; i += 1) petals.push(createPetal(true));
    }

    function drawAura() {
        if (pointerGlow <= 0.01) return;

        const radius = 170;
        const glow = ctx.createRadialGradient(auraX, auraY, 0, auraX, auraY, radius);
        glow.addColorStop(0, "rgba(154, 187, 247, " + 0.22 * pointerGlow + ")");
        glow.addColorStop(0.45, "rgba(255, 187, 244, " + 0.12 * pointerGlow + ")");
        glow.addColorStop(1, "rgba(255, 187, 244, 0)");

        ctx.save();
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(auraX, auraY, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "rgba(154, 187, 247, " + 0.18 * pointerGlow + ")";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(auraX, auraY, radius * 0.52, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
    }

    function drawPetal(petal) {
        const sway = Math.sin(petal.phase) * petal.swayAmp;
        const x = petal.x + sway;
        const y = petal.y;
        let size = petal.size;
        let alpha = petal.alpha;

        if (pointerActive) {
            const distance = Math.sqrt((x - pointerX) * (x - pointerX) + (y - pointerY) * (y - pointerY));
            if (distance < INTERACTION_RADIUS) {
                const near = 1 - distance / INTERACTION_RADIUS;
                alpha += near * 0.22;
                size *= 1 + near * 0.18;
            }
        }

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(petal.rotation);
        ctx.globalAlpha = Math.min(0.9, alpha);
        ctx.fillStyle = petal.color;
        ctx.beginPath();
        ctx.moveTo(0, -size);
        ctx.bezierCurveTo(size * 0.85, -size * 0.45, size * 0.75, size * 0.6, 0, size);
        ctx.bezierCurveTo(-size * 0.75, size * 0.6, -size * 0.85, -size * 0.45, 0, -size);
        ctx.fill();

        ctx.globalAlpha = petal.alpha * 0.22;
        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 0.8;
        ctx.beginPath();
        ctx.moveTo(0, -size * 0.75);
        ctx.quadraticCurveTo(size * 0.18, 0, 0, size * 0.75);
        ctx.stroke();
        ctx.restore();
    }

    function updatePetal(petal, delta) {
        petal.y += petal.speedY * delta * (0.7 + petal.depth * 0.6);
        petal.x += petal.speedX * delta;
        petal.phase += petal.swaySpeed * delta;
        petal.rotation += petal.rotationSpeed * delta;

        if (pointerActive) {
            const sway = Math.sin(petal.phase) * petal.swayAmp;
            const dx = petal.x + sway - pointerX;
            const dy = petal.y - pointerY;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < INTERACTION_RADIUS && distance > 0.001) {
                const push = 1 - distance / INTERACTION_RADIUS;
                const pointerSpeed = Math.min(1, Math.sqrt(pointerVX * pointerVX + pointerVY * pointerVY) / 1500);
                const force = push * (900 + pointerSpeed * 1500) * delta;
                petal.vx += (dx / distance) * force;
                petal.vy += (dy / distance) * force;
                petal.rotation += push * (0.6 + pointerSpeed) * delta;
            }
        }

        const damping = Math.exp(-2.8 * delta);
        petal.vx *= damping;
        petal.vy *= damping;
        petal.x += petal.vx * delta;
        petal.y += petal.vy * delta;

        if (petal.y > height + 50) {
            Object.assign(petal, createPetal(false));
            petal.x = Math.random() * width;
            return false;
        }

        if (petal.x < -50) petal.x = width + 50;
        else if (petal.x > width + 50) petal.x = -50;

        return true;
    }

    function frame(now) {
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        pointerVX *= Math.exp(-6 * delta);
        pointerVY *= Math.exp(-6 * delta);
        pointerGlow += ((pointerActive ? 1 : 0) - pointerGlow) * Math.min(1, delta * 8);
        if (pointerActive) {
            auraX += (pointerX - auraX) * 0.18;
            auraY += (pointerY - auraY) * 0.18;
        }

        ctx.clearRect(0, 0, width, height);
        drawAura();

        for (let i = 0; i < petals.length; i += 1) {
            if (!updatePetal(petals[i], delta)) continue;
            drawPetal(petals[i]);
        }

        frameId = window.requestAnimationFrame(frame);
    }

    function start() {
        if (frameId || reduceMotion) return;
        lastTime = performance.now();
        frameId = window.requestAnimationFrame(frame);
    }

    function stop() {
        if (!frameId) return;
        window.cancelAnimationFrame(frameId);
        frameId = null;
    }

    function drawStill() {
        ctx.clearRect(0, 0, width, height);
        petals.forEach(drawPetal);
    }

    function onResize() {
        resize();
        if (reduceMotion) drawStill();
        else start();
    }

    window.addEventListener("resize", onResize);

    window.addEventListener("mousemove", (event) => {
        const now = performance.now();
        if (lastPointerX !== null && lastPointerY !== null) {
            const elapsed = Math.max(8, now - lastPointerTime) / 1000;
            const vx = (event.clientX - lastPointerX) / elapsed;
            const vy = (event.clientY - lastPointerY) / elapsed;
            pointerVX = Math.max(-2000, Math.min(2000, vx));
            pointerVY = Math.max(-2000, Math.min(2000, vy));
        } else {
            auraX = event.clientX;
            auraY = event.clientY;
        }

        pointerX = event.clientX;
        pointerY = event.clientY;
        lastPointerX = pointerX;
        lastPointerY = pointerY;
        lastPointerTime = now;
        pointerActive = true;
    });

    window.addEventListener("mouseleave", () => {
        pointerActive = false;
        pointerVX = 0;
        pointerVY = 0;
    });

    document.addEventListener("visibilitychange", () => {
        if (document.hidden) stop();
        else if (reduceMotion) drawStill();
        else start();
    });

    resize();
    if (reduceMotion) drawStill();
    else start();
})();
