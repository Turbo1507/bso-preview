/* чип формата в блоке «О проекте» открывает этот формат в планировках */
(function () {
  document.addEventListener('touchstart', function () {}, { passive: true });
  document.addEventListener('click', function (e) {
    var chip = e.target.closest('.about-chip');
    if (!chip) return;
    var tab = document.querySelector('.plans-tab[data-plan="' + chip.dataset.plan + '"]');
    if (!tab) return;
    e.preventDefault();
    tab.click();
    document.getElementById('plans').scrollIntoView({ behavior: 'smooth' });
  });
})();
