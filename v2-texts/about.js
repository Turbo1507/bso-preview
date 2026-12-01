/* ссылка с форматом в блоке «О проекте» открывает этот формат в планировках */
(function () {
  document.addEventListener('touchstart', function () {}, { passive: true });
  document.addEventListener('click', function (e) {
    var link = e.target.closest('#about a[data-plan]');
    if (!link) return;
    var tab = document.querySelector('.plans-tab[data-plan="' + link.dataset.plan + '"]');
    if (!tab) return;
    e.preventDefault();
    tab.click();
    document.getElementById('plans').scrollIntoView({ behavior: 'smooth' });
  });
})();
