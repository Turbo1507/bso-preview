/* цена «от» и число свободных по каждому формату — из той же шахматки, что планировки */
document.addEventListener('DOMContentLoaded', function () {
  if (typeof BSO_UNITS === 'undefined') return;
  var RE = { studio: /^STUDIO/, '1bd': /^1BD$/, '1bdsky': /^1BD SKY$/, '2bd': /^2BD$/, '3bd': /^3BD$/, '3bdsky': /^3BD SKY$/, '4bd': /^4BD/ };
  function word(n) {
    var a = n % 10, b = n % 100;
    if (a === 1 && b !== 11) return 'свободна';
    return 'свободно';
  }
  document.querySelectorAll('[data-a2]').forEach(function (el) {
    var re = RE[el.dataset.a2];
    var free = BSO_UNITS.filter(function (u) { return re.test(u.t) && (u.st === 'early' || u.st === 'presale'); });
    var price = el.querySelector('.a2-price'), cnt = el.querySelector('.a2-free');
    if (!free.length) { price.textContent = 'Всё продано'; cnt.textContent = ''; return; }
    price.textContent = 'от $' + Math.min.apply(null, free.map(function (u) { return u.c; })).toLocaleString('en-US');
    cnt.textContent = free.length + ' ' + word(free.length);
  });
});
