/**
 * Mermaid 图表渲染
 * 把 mermaid 代码块转换为可拖拽、可滚轮缩放的图表卡片
 */
(function () {
  if (typeof mermaid === "undefined") {
    return;
  }

  mermaid.initialize({
    startOnLoad: false,
    theme: "base",
    securityLevel: "loose",
    fontFamily:
      'Lexend, "Noto Sans SC", "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
    fontSize: 14,
    themeVariables: {
      primaryColor: "#eef6ff",
      primaryTextColor: "#1e3e3f",
      primaryBorderColor: "#9abbf7",
      secondaryColor: "#fff1f6",
      secondaryTextColor: "#1e3e3f",
      secondaryBorderColor: "#ffb7d8",
      tertiaryColor: "#f5f2ff",
      tertiaryTextColor: "#1e3e3f",
      tertiaryBorderColor: "#c9baf3",
      lineColor: "#9aaec2",
      textColor: "#2b3a42",
      mainBkg: "#eef6ff",
      nodeBorder: "#9abbf7",
      clusterBkg: "#f8fbff",
      clusterBorder: "#d8e7f5",
      edgeLabelBackground: "#ffffff",
      titleColor: "#2b3a42",
      noteBkgColor: "#fff8e1",
      noteBorderColor: "#ffd54f",
      noteTextColor: "#5d4037",
      actorBkg: "#eef6ff",
      actorBorder: "#9abbf7",
      actorTextColor: "#1e3e3f",
      actorLineColor: "#c3d4e3",
      signalColor: "#7b8fa3",
      signalTextColor: "#455b69",
      labelBoxBkgColor: "#eef6ff",
      labelBoxBorderColor: "#9abbf7",
      labelTextColor: "#1e3e3f",
      loopTextColor: "#455b69",
      activationBkgColor: "#e2f0ff",
      activationBorderColor: "#9abbf7",
      sequenceNumberColor: "#ffffff",
      pie1: "#9abbf7",
      pie2: "#ffbbf4",
      pie3: "#b7e3f5",
      pie4: "#c9baf3",
      pie5: "#ffd7a8",
      pie6: "#a8e6cf",
      pie7: "#ffb3b3",
      pie8: "#d6e8ff",
      git0: "#9abbf7",
      git1: "#ffbbf4",
      git2: "#7fd1e8",
      git3: "#c9baf3",
      git4: "#ffd7a8",
      git5: "#a8e6cf",
      git6: "#ffb3b3",
      git7: "#d6e8ff"
    },
    flowchart: {
      useMaxWidth: false,
      curve: "basis",
      htmlLabels: true,
      nodeSpacing: 45,
      rankSpacing: 55,
      padding: 10
    },
    sequence: {
      useMaxWidth: false,
      mirrorActors: false,
      actorMargin: 50,
      messageMargin: 35
    }
  });

  var TYPE_NAMES = {
    flowchart: "流程图",
    graph: "流程图",
    sequenceDiagram: "时序图",
    classDiagram: "类图",
    stateDiagram: "状态图",
    "stateDiagram-v2": "状态图",
    erDiagram: "ER 图",
    gantt: "甘特图",
    pie: "饼图",
    journey: "用户旅程",
    mindmap: "思维导图",
    timeline: "时间线",
    gitGraph: "Git 图",
    quadrantChart: "象限图",
    requirementDiagram: "需求图",
    C4Context: "C4 图",
    C4Container: "C4 图",
    C4Component: "C4 图",
    C4Dynamic: "C4 图",
    C4Deployment: "C4 图"
  };

  function detectType(source) {
    var lines = source.split(/\r?\n/);
    for (var i = 0; i < lines.length; i += 1) {
      var line = lines[i].trim();
      if (!line || line.indexOf("%%") === 0) {
        continue;
      }
      var keyword = line.split(/\s+/)[0].replace(/;$/, "");
      return TYPE_NAMES[keyword] || "图表";
    }
    return "图表";
  }

  function createFigure(source) {
    var figure = document.createElement("figure");
    figure.className = "mermaid-figure";

    var caption = document.createElement("figcaption");
    caption.className = "mermaid-caption";

    var dot = document.createElement("span");
    dot.className = "mermaid-caption-dot";

    var text = document.createElement("span");
    text.className = "mermaid-caption-text";
    text.textContent = detectType(source);

    var hint = document.createElement("span");
    hint.className = "mermaid-caption-hint";
    hint.textContent = "拖动平移 · 滚轮缩放";

    var tag = document.createElement("span");
    tag.className = "mermaid-caption-tag";
    tag.textContent = "MERMAID";

    caption.appendChild(dot);
    caption.appendChild(text);
    caption.appendChild(hint);
    caption.appendChild(tag);

    var container = document.createElement("div");
    container.className = "mermaid";
    container.title = "拖动平移，滚轮缩放，双击复位";
    container.textContent = source;
    container.dataset.source = source;

    figure.appendChild(caption);
    figure.appendChild(container);
    return figure;
  }

  function extractText(figure) {
    var codeCell = figure.querySelector(".code");
    if (!codeCell) {
      return figure.textContent || "";
    }
    var lines = Array.prototype.map.call(
      codeCell.querySelectorAll(".line"),
      function (line) {
        return line.textContent;
      }
    );
    return lines.length ? lines.join("\n") : codeCell.textContent || "";
  }

  function decorate(container) {
    var svg = container.querySelector("svg");
    if (!svg) {
      return;
    }

    var figure = container.closest(".mermaid-figure");
    var captionText = figure ? figure.querySelector(".mermaid-caption-text") : null;
    svg.setAttribute("role", "img");
    svg.setAttribute("aria-label", "Mermaid " + (captionText ? captionText.textContent : "图表"));

    Array.prototype.forEach.call(container.querySelectorAll("rect"), function (rect) {
      if (rect.closest("marker")) {
        return;
      }
      rect.setAttribute("rx", "7");
      rect.setAttribute("ry", "7");
    });
  }

  function setupViewer(container) {
    if (container._mermaidView) {
      container._mermaidView.reset();
      return;
    }

    var svg = container.querySelector("svg");
    if (!svg) {
      return;
    }

    var viewBox = svg.viewBox && svg.viewBox.baseVal;
    var rect = svg.getBoundingClientRect();
    var naturalW = (viewBox && viewBox.width) || rect.width;
    var naturalH = (viewBox && viewBox.height) || rect.height;
    if (!naturalW || !naturalH) {
      return;
    }

    svg.style.position = "absolute";
    svg.style.left = "0";
    svg.style.top = "0";
    svg.style.width = naturalW + "px";
    svg.style.height = naturalH + "px";
    svg.style.maxWidth = "none";
    svg.style.transformOrigin = "0 0";

    var state = {
      fit: 1,
      scale: 1,
      tx: 0,
      ty: 0,
      dragging: false,
      startX: 0,
      startY: 0,
      startTx: 0,
      startTy: 0
    };
    container._mermaidView = state;

    function apply() {
      svg.style.transform =
        "translate(" + state.tx + "px, " + state.ty + "px) scale(" + state.scale + ")";
    }

    function fit() {
      var width = container.clientWidth;
      var padding = 16;
      var maxHeight = Math.min(640, Math.max(320, window.innerHeight * 0.72));
      var availableW = Math.max(80, width - padding * 2);
      var availableH = Math.max(80, maxHeight - padding * 2);
      var scale = Math.min(1, availableW / naturalW, availableH / naturalH);
      var viewHeight = Math.min(maxHeight, naturalH * scale + padding * 2);
      state.fit = scale;
      state.scale = scale;
      state.tx = (width - naturalW * scale) / 2;
      state.ty = (viewHeight - naturalH * scale) / 2;
      container.style.height = viewHeight + "px";
      apply();
    }

    state.reset = fit;

    container.addEventListener(
      "wheel",
      function (event) {
        event.preventDefault();
        var delta = event.deltaY;
        if (event.deltaMode === 1) {
          delta *= 16;
        } else if (event.deltaMode === 2) {
          delta *= container.clientHeight;
        }

        var box = container.getBoundingClientRect();
        var x = event.clientX - box.left;
        var y = event.clientY - box.top;
        var factor = Math.exp(-delta * 0.0012);
        var maxScale = Math.max(1, state.fit * 4);
        var next = state.scale * factor;
        if (next <= state.fit) {
          fit();
          return;
        }
        if (next > maxScale) {
          next = maxScale;
        }

        var contentX = (x - state.tx) / state.scale;
        var contentY = (y - state.ty) / state.scale;
        state.scale = next;
        state.tx = x - contentX * next;
        state.ty = y - contentY * next;
        apply();
      },
      { passive: false }
    );

    container.addEventListener("pointerdown", function (event) {
      if (event.pointerType === "mouse" && event.button !== 0) {
        return;
      }
      state.dragging = true;
      state.startX = event.clientX;
      state.startY = event.clientY;
      state.startTx = state.tx;
      state.startTy = state.ty;
      container.classList.add("is-dragging");
      try {
        container.setPointerCapture(event.pointerId);
      } catch (e) {}
      event.preventDefault();
    });

    container.addEventListener("pointermove", function (event) {
      if (!state.dragging) {
        return;
      }
      state.tx = state.startTx + (event.clientX - state.startX);
      state.ty = state.startTy + (event.clientY - state.startY);
      apply();
      event.preventDefault();
    });

    function endDrag(event) {
      if (!state.dragging) {
        return;
      }
      state.dragging = false;
      container.classList.remove("is-dragging");
      try {
        container.releasePointerCapture(event.pointerId);
      } catch (e) {}
    }

    container.addEventListener("pointerup", endDrag);
    container.addEventListener("pointercancel", endDrag);

    container.addEventListener("dblclick", function (event) {
      event.preventDefault();
      fit();
    });

    fit();
  }

  async function renderAll(containers) {
    for (var i = 0; i < containers.length; i += 1) {
      var container = containers[i];
      try {
        await mermaid.run({ nodes: [container] });
        container.classList.add("mermaid-ready");
        decorate(container);
        setupViewer(container);
      } catch (e) {
        container.classList.add("mermaid-error");
        container.textContent = container.dataset.source || "";
        if (window.console && console.warn) {
          console.warn("Mermaid 渲染失败:", e);
        }
      }
    }
  }

  function render() {
    var containers = [];

    function replaceWithFigure(node, source) {
      var figure = createFigure(source);
      node.parentNode.replaceChild(figure, node);
      containers.push(figure.querySelector(".mermaid"));
    }

    Array.prototype.forEach.call(
      document.querySelectorAll("pre > code.mermaid"),
      function (code) {
        replaceWithFigure(code.parentNode, code.textContent || "");
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("figure.highlight.mermaid"),
      function (figure) {
        replaceWithFigure(figure, extractText(figure));
      }
    );

    Array.prototype.forEach.call(
      document.querySelectorAll("pre > code.language-mermaid"),
      function (code) {
        replaceWithFigure(code.parentNode, code.textContent || "");
      }
    );

    if (containers.length) {
      renderAll(containers);
    }
  }

  var resizeTimer = null;
  window.addEventListener("resize", function () {
    if (resizeTimer) {
      clearTimeout(resizeTimer);
    }
    resizeTimer = setTimeout(function () {
      Array.prototype.forEach.call(
        document.querySelectorAll(".mermaid"),
        function (container) {
          if (container._mermaidView) {
            container._mermaidView.reset();
          }
        }
      );
    }, 150);
  });

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
