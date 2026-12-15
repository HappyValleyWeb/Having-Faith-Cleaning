/* Before/after sliders: drag the range to reveal the clean side. */
document.querySelectorAll('.ba').forEach(function (el) {
  var r = el.querySelector('input[type=range]');
  if (!r) return;
  var set = function () { el.style.setProperty('--x', r.value + '%'); };
  r.addEventListener('input', set);
  set();
});
