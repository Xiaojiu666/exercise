/* =========================================================
   LEAN 45 — dependency-free SVG charts
   ========================================================= */
window.LeanCharts = (function () {
  "use strict";

  function esc(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function niceBounds(values, step) {
    const rawMin = Math.min.apply(null, values);
    const rawMax = Math.max.apply(null, values);
    let min = Math.floor((rawMin - step * 0.55) / step) * step;
    let max = Math.ceil((rawMax + step * 0.55) / step) * step;
    if (max - min < step * 2) {
      max += step;
      min -= step;
    }
    return { min: min, max: max };
  }

  function sparkline(values, options) {
    const opts = options || {};
    const width = opts.width || 78;
    const height = opts.height || 30;
    const pad = 3;
    if (!values || values.length < 2) {
      return "";
    }
    const min = Math.min.apply(null, values);
    const max = Math.max.apply(null, values);
    const span = max - min || 1;
    const points = values.map(function (value, index) {
      const x = pad + (index / (values.length - 1)) * (width - pad * 2);
      const y = height - pad - ((value - min) / span) * (height - pad * 2);
      return [x, y];
    });
    const line = points
      .map(function (point, index) {
        return (index ? "L" : "M") + point[0].toFixed(1) + " " + point[1].toFixed(1);
      })
      .join(" ");
    const area = line + " L" + (width - pad) + " " + (height - pad) + " L" + pad + " " + (height - pad) + " Z";
    const last = points[points.length - 1];
    return (
      '<svg class="spark" viewBox="0 0 ' + width + " " + height + '" aria-hidden="true">' +
      '<path class="area" d="' + area + '"></path>' +
      '<path class="line" d="' + line + '"></path>' +
      '<circle cx="' + last[0].toFixed(1) + '" cy="' + last[1].toFixed(1) + '" r="2.4"></circle>' +
      "</svg>"
    );
  }

  function lineChart(container, data, metric) {
    if (!container) {
      return;
    }
    container.innerHTML = "";
    if (!data || !data.length) {
      container.innerHTML = '<div class="chart-empty">还没有可展示的数据。<br>去「记录」添加第一条体重吧。</div>';
      return;
    }

    const width = Math.max(300, container.clientWidth || 640);
    const height = Math.max(200, container.clientHeight || 282);
    const pad = { left: 42, right: 16, top: 18, bottom: 30 };
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;

    const values = data.map(function (item) {
      return Number(item.value);
    });
    const bounds = niceBounds(values, metric.step || 0.5);
    const yFor = function (value) {
      return pad.top + ((bounds.max - value) / (bounds.max - bounds.min)) * plotH;
    };
    const xFor = function (index) {
      if (data.length === 1) {
        return pad.left + plotW / 2;
      }
      return pad.left + (index / (data.length - 1)) * plotW;
    };

    const ticks = [];
    for (let value = bounds.min; value <= bounds.max + 0.00001; value += metric.step || 0.5) {
      ticks.push(Number(value.toFixed(4)));
    }

    const points = data.map(function (item, index) {
      return {
        x: xFor(index),
        y: yFor(Number(item.value)),
        value: Number(item.value),
        item: item
      };
    });

    const linePath = points
      .map(function (point, index) {
        return (index ? "L" : "M") + point.x.toFixed(1) + " " + point.y.toFixed(1);
      })
      .join(" ");

    const areaPath =
      linePath +
      " L" + points[points.length - 1].x.toFixed(1) + " " + (pad.top + plotH) +
      " L" + points[0].x.toFixed(1) + " " + (pad.top + plotH) + " Z";

    const grid = ticks
      .map(function (tick) {
        const y = yFor(tick);
        return (
          '<line x1="' + pad.left + '" y1="' + y.toFixed(1) + '" x2="' + (width - pad.right) + '" y2="' + y.toFixed(1) +
          '" stroke="rgba(20,32,25,.08)" stroke-width="1" stroke-dasharray="2 5"></line>' +
          '<text x="' + (pad.left - 9) + '" y="' + (y + 3.2).toFixed(1) +
          '" text-anchor="end" fill="#8b9185" font-size="10.5" font-family="Bahnschrift, Segoe UI, sans-serif">' +
          tick.toFixed(metric.decimals) + "</text>"
        );
      })
      .join("");

    const maxLabels = width < 480 ? 5 : 8;
    const labelStep = Math.max(1, Math.ceil((points.length - 1) / Math.max(1, maxLabels - 1)));
    const labels = points
      .map(function (point, index) {
        if (index !== 0 && index !== points.length - 1 && index % labelStep !== 0) {
          return "";
        }
        return (
          '<text x="' + point.x.toFixed(1) + '" y="' + (height - 8) +
          '" text-anchor="middle" fill="#8b9185" font-size="10.5" font-family="Segoe UI, PingFang SC, sans-serif">' +
          esc(point.item.label) + "</text>"
        );
      })
      .join("");

    const dots = points
      .map(function (point, index) {
        if (index === points.length - 1) {
          return (
            '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="7" fill="' + metric.color +
            '" opacity=".12"></circle>' +
            '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="4.6" fill="#d8fa63" stroke="' +
            metric.color + '" stroke-width="2"></circle>'
          );
        }
        if (data.length > 12) {
          return "";
        }
        return (
          '<circle cx="' + point.x.toFixed(1) + '" cy="' + point.y.toFixed(1) + '" r="3.1" fill="#fbfaf4" stroke="' +
          metric.color + '" stroke-width="1.7"></circle>'
        );
      })
      .join("");

    const svg =
      '<svg viewBox="0 0 ' + width + " " + height + '" role="img" aria-label="' +
      esc(metric.label + "趋势图，共 " + data.length + " 条记录") + '">' +
      "<defs>" +
      '<linearGradient id="chartArea" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0%" stop-color="' + metric.color + '" stop-opacity=".18"></stop>' +
      '<stop offset="100%" stop-color="' + metric.color + '" stop-opacity="0"></stop>' +
      "</linearGradient>" +
      "</defs>" +
      grid +
      '<path d="' + areaPath + '" fill="url(#chartArea)"></path>' +
      '<path d="' + linePath + '" fill="none" stroke="' + metric.color +
      '" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"></path>' +
      dots +
      labels +
      '<line class="chart-cursor" x1="0" y1="' + pad.top + '" x2="0" y2="' + (pad.top + plotH) +
      '" stroke="' + metric.color + '" stroke-width="1" stroke-dasharray="3 4" opacity="0"></line>' +
      "</svg>";

    container.innerHTML = svg + '<div class="chart-tooltip" role="status"></div>';

    const tooltip = container.querySelector(".chart-tooltip");
    const cursor = container.querySelector(".chart-cursor");
    const svgEl = container.querySelector("svg");

    function showAt(index) {
      const point = points[index];
      if (!point) {
        return;
      }
      const previous = index > 0 ? points[index - 1] : null;
      const delta = previous ? point.value - previous.value : null;
      const deltaText = delta === null
        ? "第一条记录"
        : (delta > 0 ? "↑ " : delta < 0 ? "↓ " : "→ ") + Math.abs(delta).toFixed(metric.decimals) + " " + metric.unit;
      tooltip.innerHTML =
        "<strong>" + point.value.toFixed(metric.decimals) + " " + esc(metric.unit) + "</strong>" +
        "<span>" + esc(point.item.fullDate) + " · " + esc(deltaText) + "</span>";
      const x = (point.x / width) * container.clientWidth;
      const y = (point.y / height) * container.clientHeight;
      tooltip.style.left = Math.max(52, Math.min(container.clientWidth - 52, x)) + "px";
      tooltip.style.top = Math.max(38, y) + "px";
      tooltip.classList.add("show");
      if (cursor) {
        cursor.setAttribute("x1", point.x.toFixed(1));
        cursor.setAttribute("x2", point.x.toFixed(1));
        cursor.setAttribute("opacity", "0.44");
      }
    }

    function hide() {
      tooltip.classList.remove("show");
      if (cursor) {
        cursor.setAttribute("opacity", "0");
      }
    }

    function nearestIndex(clientX) {
      const rect = container.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * width;
      let best = 0;
      let distance = Infinity;
      points.forEach(function (point, index) {
        const d = Math.abs(point.x - x);
        if (d < distance) {
          distance = d;
          best = index;
        }
      });
      return best;
    }

    container.addEventListener("pointermove", function (event) {
      showAt(nearestIndex(event.clientX));
    });
    container.addEventListener("pointerleave", hide);
    container.addEventListener("pointerdown", function (event) {
      showAt(nearestIndex(event.clientX));
    });

    if (svgEl) {
      svgEl.setAttribute("focusable", "false");
    }
  }

  return {
    sparkline: sparkline,
    lineChart: lineChart
  };
})();
