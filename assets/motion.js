/* ZeroLab Stage 2 — 절제된 모션 (스크롤 진입 페이드인) 최소 스크립트
   ai/·data/ 하위 페이지 19개(ai/ai-cross-review-template.html 1 + PR #14 확장 18)에서 로드합니다.
   홈 index.html은 3단계 경량화에서 별도로 다룹니다.
   - JS가 없거나 prefers-reduced-motion: reduce 이면 html.motion-ready를 붙이지 않으므로
     CSS가 어떤 요소도 숨기지 않습니다. (내용은 항상 그대로 보입니다.)
   - 화면에 들어온 .reveal 요소에 .is-visible을 한 번만 붙이고 관찰을 끝냅니다. */
(function () {
  var root = document.documentElement;
  if (!("IntersectionObserver" in window)) return;

  var mq = window.matchMedia ? window.matchMedia("(prefers-reduced-motion: reduce)") : null;
  if (mq && mq.matches) return;

  var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
  if (!items.length) return;

  root.classList.add("motion-ready");

  var io = new IntersectionObserver(function (entries, observer) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.01 });

  items.forEach(function (el) { io.observe(el); });

  /* 안전장치: 관찰 콜백이 늦거나 오지 않아도 화면 안에 들어온 요소는 보이게 합니다. */
  function showInView() {
    items.forEach(function (el) {
      if (el.classList.contains("is-visible")) return;
      var r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) {
        el.classList.add("is-visible");
        io.unobserve(el);
      }
    });
  }
  window.addEventListener("load", function () { setTimeout(showInView, 300); });

  /* 사용자가 실행 중에 '모션 줄이기'를 켜면 곧바로 모든 요소를 보여 줍니다. */
  if (mq && mq.addEventListener) {
    mq.addEventListener("change", function (e) {
      if (e.matches) {
        items.forEach(function (el) { el.classList.add("is-visible"); });
        root.classList.remove("motion-ready");
        io.disconnect();
      }
    });
  }
})();
