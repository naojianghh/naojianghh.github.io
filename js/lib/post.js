(function () {
    "use strict";

    function clamp(value, min, max) {
        return Math.min(max, Math.max(min, value));
    }

    function absoluteTop(element) {
        let top = 0;
        let node = element;
        while (node) {
            top += node.offsetTop;
            node = node.offsetParent;
        }
        return top;
    }

    function init() {
        const page = document.querySelector(".post-page");
        if (!page) return;

        const content = page.querySelector(".content");
        const toc = document.getElementById("post-toc");
        const tocBody = document.getElementById("post-toc-body");
        const tocCount = document.getElementById("post-toc-count");
        const tocPercent = document.getElementById("post-toc-percent");
        const tocBar = document.getElementById("post-toc-bar");
        const topBar = document.getElementById("reading-progress-bar");
        const mask = document.getElementById("post-toc-mask");
        const toggle = document.getElementById("post-toc-toggle");
        const backTop = document.getElementById("back-to-top");

        if (!content || !toc || !tocBody) return;

        const headings = Array.from(content.querySelectorAll("h2, h3")).filter(
            (heading) => (heading.textContent || "").trim().length > 0
        );
        const hasToc = headings.length > 0;
        const links = [];
        const linkMap = new Map();
        let activeId = null;
        let frame = 0;

        if (!hasToc) document.body.classList.add("toc-empty");

        if (hasToc) {
            headings.forEach((heading, index) => {
                if (!heading.id) heading.id = "heading-" + (index + 1);

                const link = document.createElement("a");
                link.className = "toc-link level-" + heading.tagName.slice(1);
                link.href = "#" + heading.id;
                link.textContent = (heading.textContent || "").trim();
                link.dataset.target = heading.id;

                link.addEventListener("click", () => {
                    closeToc();
                });

                tocBody.appendChild(link);
                links.push(link);
                linkMap.set(heading.id, link);
            });

            if (tocCount) tocCount.textContent = headings.length + " 节";
        }

        function setActive(id) {
            if (!hasToc || id === activeId) return;
            activeId = id;
            links.forEach((link) => {
                const isActive = link.dataset.target === id;
                link.classList.toggle("active", isActive);
                if (isActive) link.setAttribute("aria-current", "location");
                else link.removeAttribute("aria-current");
            });

            const link = linkMap.get(id);
            if (!link) return;

            const linkTop = link.offsetTop - tocBody.scrollTop;
            const visible = linkTop >= 0 && linkTop + link.offsetHeight <= tocBody.clientHeight;
            if (!visible) {
                const target = link.offsetTop - tocBody.clientHeight / 2 + link.offsetHeight / 2;
                if (typeof tocBody.scrollTo === "function") {
                    tocBody.scrollTo({ top: Math.max(0, target), behavior: "smooth" });
                } else {
                    tocBody.scrollTop = Math.max(0, target);
                }
            }
        }

        function update() {
            frame = 0;
            const scrollY = window.scrollY || document.documentElement.scrollTop || 0;
            const doc = document.documentElement;

            const maxScroll = doc.scrollHeight - window.innerHeight;
            const pageProgress = maxScroll > 0 ? clamp(scrollY / maxScroll, 0, 1) : 1;
            if (topBar) topBar.style.transform = "scaleX(" + pageProgress + ")";

            if (hasToc) {
                const contentTop = absoluteTop(content);
                const start = contentTop - 100;
                const end = contentTop + content.offsetHeight - window.innerHeight + 100;
                const readProgress = end > start ? clamp((scrollY - start) / (end - start), 0, 1) : 1;
                const percentText = Math.round(readProgress * 100) + "%";
                if (tocPercent) tocPercent.textContent = percentText;
                if (tocBar) tocBar.style.width = percentText;

                let current = headings[0].id;
                for (let i = 0; i < headings.length; i += 1) {
                    if (absoluteTop(headings[i]) <= scrollY + 132) current = headings[i].id;
                    else break;
                }

                if (scrollY + window.innerHeight >= doc.scrollHeight - 8) {
                    current = headings[headings.length - 1].id;
                }

                setActive(current);
            }

            if (backTop) backTop.classList.toggle("show", scrollY > 320);
        }

        function requestUpdate() {
            if (frame) return;
            frame = window.requestAnimationFrame(update);
        }

        function openToc() {
            if (!toc || !toggle || !hasToc) return;
            toc.classList.add("open");
            document.body.classList.add("toc-open");
            if (mask) mask.classList.add("show");
            toggle.setAttribute("aria-expanded", "true");
        }

        function closeToc() {
            if (!toc || !toggle) return;
            if (!toc.classList.contains("open")) return;
            toc.classList.remove("open");
            document.body.classList.remove("toc-open");
            if (mask) mask.classList.remove("show");
            toggle.setAttribute("aria-expanded", "false");
        }

        if (backTop) {
            backTop.addEventListener("click", () => {
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        if (toggle) {
            toggle.addEventListener("click", () => {
                if (toc.classList.contains("open")) closeToc();
                else openToc();
            });
        }

        if (mask) mask.addEventListener("click", closeToc);

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") closeToc();
        });

        const mobileQuery = window.matchMedia("(max-width: 1239px)");
        const handleQuery = (event) => {
            if (!event.matches) closeToc();
        };
        if (typeof mobileQuery.addEventListener === "function") {
            mobileQuery.addEventListener("change", handleQuery);
        } else if (typeof mobileQuery.addListener === "function") {
            mobileQuery.addListener(handleQuery);
        }

        content.querySelectorAll("table").forEach((table) => {
            if (table.classList.contains("hljs-ln")) return;
            if (table.parentElement && table.parentElement.classList.contains("table-wrap")) return;
            const wrap = document.createElement("div");
            wrap.className = "table-wrap";
            table.parentNode.insertBefore(wrap, table);
            wrap.appendChild(table);
        });

        window.addEventListener("scroll", requestUpdate, { passive: true });
        window.addEventListener("resize", requestUpdate);
        window.addEventListener("load", requestUpdate);
        window.addEventListener("hashchange", requestUpdate);

        update();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
