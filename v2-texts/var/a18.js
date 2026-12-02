/* точки под лентой прогулки «О Black Sands Oasis» на телефоне */
(function () {
  var track = document.querySelector('.a18-walk'), dots = document.getElementById('aboutDots');
  if (!track || !dots) return;
  var cards = track.children;
  for (var i = 0; i < cards.length; i++) dots.appendChild(document.createElement('span'));
  function upd() {
    var max = track.scrollWidth - track.clientWidth;
    var idx = max > 0 ? Math.round(track.scrollLeft / max * (cards.length - 1)) : 0;
    for (var k = 0; k < dots.children.length; k++) dots.children[k].classList.toggle('on', k === idx);
  }
  track.addEventListener('scroll', upd, { passive: true });
  upd();
})();
