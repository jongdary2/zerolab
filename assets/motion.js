/* ZeroLab Stage 2 — 절제된 모션 (스크롤 진입 페이드인 + 숫자 카운트업) 최소 스크립트
   ai/·data/ 하위 페이지 19개, forms.html, 홈 index.html 에서 로드합니다.
   - JS가 없거나 prefers-reduced-motion: reduce 이면 html.motion-ready를 붙이지 않으므로
     CSS가 어떤 요소도 숨기지 않습니다. (내용은 항상 그대로 보입니다.)
   - 화면에 들어온 .reveal 요소에 .is-visible을 한 번만 붙이고 관찰을 끝냅니다.
   - data-count-to 가 붙은 숫자(예: 600+)는 화면에 들어올 때 0부터 세어 올라갑니다.
     HTML에는 최종값이 이미 적혀 있어 no-JS·모션 줄이기에서는 그대로 보입니다. */
(function () {
  var root = document.documentElement;
  if (!("IntersectionObserver" in window)) return;

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq && mq.matches) return;

  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  var counters = Array.prototype.slice.call(document.querySelectorAll("[data-count-to]"));
  if (!items.length && !counters.length) return;

  root.classList.add("motion-ready");

  var io = null;
  if (items.length) {
    io = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ── 숫자 카운트업 (data-count-to) ───────────────────────────────
     예) <span data-count-to="600" data-count-suffix="+">600+</span>
     화면에 35% 이상 들어오면 0 → 목표값까지 약 0.9초 동안 세어 올립니다. */
  var countIO = null;
  var countRunning = null;

  function finalText(el) {
    var target = parseFloat(el.getAttribute("data-count-to"));
    var prefix = el.getAttribute("data-count-prefix") || "";
    var suffix = el.getAttribute("data-count-suffix") || "";
    if (!isFinite(target)) return el.textContent;
    return prefix + target.toLocaleString("en-US") + suffix;
  }

  function runCount(el) {
    if (el.getAttribute("data-count-done") === "1") return;
    el.setAttribute("data-count-done", "1");
    var target = parseFloat(el.getAttribute("data-count-to"));
    if (!isFinite(target) || typeof window.requestAnimationFrame !== "function") return;
    var prefix = el.getAttribute("data-count-prefix") || "";
    var suffix = el.getAttribute("data-count-suffix") || "";
    var dur = 1000;
    var start = null;
    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + Math.round(target * eased).toLocaleString("en-US") + suffix;
      if (p < 1) window.requestAnimationFrame(step);
      else el.textContent = finalText(el);
    }
    countRunning = window.requestAnimationFrame(step);
  }

  if (counters.length && typeof window.requestAnimationFrame === "function") {
    countIO = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          runCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    counters.forEach(function (el) { countIO.observe(el); });
  }

  /* 안전장치: 관찰 콜백이 늦거나 오지 않아도 화면 안에 들어온 요소는 보이게 합니다. */
  function showInView() {
    items.forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add("is-visible");
        if (io) io.unobserve(el);
      }
    });
    counters.forEach(function (el) {
      if (el.getAttribute("data-count-done") === "1") return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        runCount(el);
        if (countIO) countIO.unobserve(el);
      }
    });
  }
  window.addEventListener("load", function () { setTimeout(showInView, 300); });

  /* 사용자가 실행 중에 '모션 줄이기'를 켜면 곧바로 모든 요소를 보여 줍니다. */
  if (mq && mq.addEventListener) {
    mq.addEventListener("change", function (e) {
      if (e.matches) {
        items.forEach(function (el) { el.classList.add("is-visible"); });
        counters.forEach(function (el) { el.textContent = finalText(el); });
        root.classList.remove("motion-ready");
        if (io) io.disconnect();
        if (countIO) countIO.disconnect();
      }
    });
  }
})();
