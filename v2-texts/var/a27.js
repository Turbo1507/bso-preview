/* точки под лентами блока 2: одна точка на каждую позицию, до которой лента реально доезжает */
document.querySelectorAll('.a26-bento').forEach(function (track) {
  var dots = document.getElementById(track.dataset.dots);
  if (!dots) return;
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
});

/* в превью готовы RU и EN, список языков ведёт на их адреса */
document.querySelectorAll('[data-lang-opt="ru"],[data-lang-opt="en"]').forEach(function (a) {
  a.href = '/bso-preview/v2-texts/v27/' + (a.getAttribute('data-lang-opt') === 'en' ? 'en/' : '');
});
