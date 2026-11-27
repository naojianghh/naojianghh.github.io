(function () {
    "use strict";

    const canvas = document.getElementById("background");
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const palette = ["#ffc2da", "#ffd7e7", "#ffe9f2", "#cfe3ff", "#e6d9ff"];
    const petals = [];

    let width = 0;
    let height = 0;
    let dpr = 1;
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let frameId = null;
    let lastTime = 0;

    function createPetal(initial) {
        const size = 6 + Math.random() * 7;
        return {
            x: Math.random() * width,
            y: initial ? Math.random() * height : -30 - Math.random() * height * 0.4,
            size: size,
            speedY: 10 + Math.random() * 22,
            speedX: -7 + Math.random() * 14,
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

    function drawPetal(petal) {
        const sway = Math.sin(petal.phase) * petal.swayAmp;
        const x = petal.x + sway + targetX * petal.depth * 14;
        const y = petal.y + targetY * petal.depth * 10;
        const size = petal.size;

        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(petal.rotation);
        ctx.globalAlpha = petal.alpha;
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

    function frame(now) {
        const delta = Math.min((now - lastTime) / 1000, 0.05);
        lastTime = now;

        ctx.clearRect(0, 0, width, height);
        targetX += (mouseX - targetX) * 0.035;
        targetY += (mouseY - targetY) * 0.035;

        for (let i = 0; i < petals.length; i += 1) {
            const petal = petals[i];
            petal.y += petal.speedY * delta * (0.7 + petal.depth * 0.6);
            petal.x += petal.speedX * delta;
            petal.phase += petal.swaySpeed * delta;
            petal.rotation += petal.rotationSpeed * delta;

            if (petal.y > height + 40) {
                petals[i] = createPetal(false);
                petals[i].x = Math.random() * width;
                continue;
            }
            if (petal.x < -40) petal.x = width + 40;
            else if (petal.x > width + 40) petal.x = -40;

            drawPetal(petal);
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
        mouseX = (event.clientX / width - 0.5) * 2;
        mouseY = (event.clientY / height - 0.5) * 2;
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
