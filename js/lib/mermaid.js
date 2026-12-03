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
    theme: "default",
    securityLevel: "loose",
    flowchart: { useMaxWidth: true },
    sequence: { useMaxWidth: true }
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
