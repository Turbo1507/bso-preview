/* точки под лентой «О Black Sands Oasis»: одна точка на каждую позицию, до которой лента реально доезжает */
(function () {
  var track = document.querySelector('.a22-bento'), dots = document.getElementById('aboutDots');
  if (!track || !dots) return;
  var pos = [], w = -1;
  function build() {
    var max = track.scrollWidth - track.clientWidth, cards = track.children, base = cards[0].offsetLeft;
    pos = [];
    for (var i = 0; i < cards.length; i++) {
      var p = Math.min(cards[i].offsetLeft - base, max);
      if (!pos.length || p - pos[pos.length - 1] > 8) pos.push(p);
    }
    dots.innerHTML = '';
    if (pos.length > 1) for (var k = 0; k < pos.length; k++) dots.appendChild(document.createElement('span'));
    upd();
  }
  function upd() {
    var idx = 0, best = Infinity;
    for (var k = 0; k < pos.length; k++) { var d = Math.abs(pos[k] - track.scrollLeft); if (d < best) { best = d; idx = k; } }
    for (var j = 0; j < dots.children.length; j++) dots.children[j].classList.toggle('on', j === idx);
  }
  track.addEventListener('scroll', upd, { passive: true });
  window.addEventListener('resize', function () { if (innerWidth !== w) { w = innerWidth; build(); } });
  w = innerWidth; build();
})();
