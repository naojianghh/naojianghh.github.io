/**
 * Mermaid 图表渲染
 * 把 Hexo 高亮后的 mermaid 代码块还原成图表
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
      '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Segoe UI", sans-serif',
    fontSize: 14,
    themeVariables: {
      // 基础色：取主题的青、蓝、粉色系
      primaryColor: "#e6f7fb",
      primaryTextColor: "#2b3a42",
      primaryBorderColor: "#00bcd4",
      secondaryColor: "#fff3f7",
      secondaryTextColor: "#402b33",
      secondaryBorderColor: "#ffa2c4",
      tertiaryColor: "#eef6ff",
      tertiaryTextColor: "#2b3542",
      tertiaryBorderColor: "#03a9f4",
      lineColor: "#8aa0ab",
      textColor: "#2b3a42",
      mainBkg: "#e6f7fb",
      nodeBorder: "#00bcd4",
      clusterBkg: "#f6fafc",
      clusterBorder: "#cfe3ec",
      edgeLabelBackground: "#ffffff",
      titleColor: "#2b3a42",
      // 备注块
      noteBkgColor: "#fff8e1",
      noteBorderColor: "#ffd54f",
      noteTextColor: "#5d4037",
      // 时序图
      actorBkg: "#e6f7fb",
      actorBorder: "#00bcd4",
      actorTextColor: "#2b3a42",
      actorLineColor: "#b6ccd6",
      signalColor: "#607d8b",
      signalTextColor: "#37474f",
      labelBoxBkgColor: "#e6f7fb",
      labelBoxBorderColor: "#00bcd4",
      labelTextColor: "#2b3a42",
      loopTextColor: "#37474f",
      activationBkgColor: "#d7f0f7",
      activationBorderColor: "#00bcd4",
      sequenceNumberColor: "#ffffff"
    },
    flowchart: { useMaxWidth: true, curve: "basis", htmlLabels: true },
    sequence: { useMaxWidth: true, mirrorActors: false, actorMargin: 56 }
  });

  // Hexo 开启 line_number 后，代码块会被渲染成
  // <figure class="highlight mermaid"><table><tr>
  //   <td class="gutter">行号</td><td class="code">代码</td>
  // </tr></table></figure>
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

  function render() {
    var containers = [];

    function replacePre(pre) {
      if (!pre || !pre.parentNode) {
        return;
      }
      var container = document.createElement("div");
      container.className = "mermaid";
      container.textContent = pre.textContent || "";
      pre.parentNode.replaceChild(container, pre);
      containers.push(container);
    }

    // 主路径：marked 直接输出 <pre><code class="mermaid">
    Array.prototype.forEach.call(
      document.querySelectorAll("pre > code.mermaid"),
      function (code) {
        replacePre(code.parentNode);
      }
    );

    // 兼容被 highlight 处理成表格结构的情况
    Array.prototype.forEach.call(
      document.querySelectorAll("figure.highlight.mermaid"),
      function (figure) {
        var container = document.createElement("div");
        container.className = "mermaid";
        container.textContent = extractText(figure);
        if (figure.parentNode) {
          figure.parentNode.replaceChild(container, figure);
          containers.push(container);
        }
      }
    );

    // 兜底：<pre><code class="language-mermaid">
    Array.prototype.forEach.call(
      document.querySelectorAll("pre > code.language-mermaid"),
      function (code) {
        replacePre(code.parentNode);
      }
    );

    containers.forEach(function (el) {
      try {
        mermaid.run({ nodes: [el] });
      } catch (e) {
        // 单个图表语法错误不影响其他图表
        if (window.console && console.warn) {
          console.warn("Mermaid 渲染失败:", e);
        }
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", render);
  } else {
    render();
  }
})();
