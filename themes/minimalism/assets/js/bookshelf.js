// 書櫃（/bookshelf/）：點書抽出來翻到正面，點書籤打開信紙或卡片
(function () {
  var shelf = document.querySelector('.bookshelf');
  if (!shelf) return;

  // 書背的字太長時縮小，直到放得下
  function fit() {
    shelf.querySelectorAll('.spine .t, .spine .a').forEach(function (el) {
      el.style.fontSize = '';
      var size = parseFloat(getComputedStyle(el).fontSize), min = el.classList.contains('t') ? 9 : 7;
      while (size > min && (el.scrollHeight > el.clientHeight + 1 || el.scrollWidth > el.clientWidth + 1)) {
        size -= 0.5; el.style.fontSize = size + 'px';
      }
    });
  }

  // 每一排最右邊那本書斜靠在前一本上，角度隨機（6°–13°）
  function lean() {
    shelf.querySelectorAll('.row').forEach(function (row) {
      var books = row.querySelectorAll('.book');
      if (books.length < 2) return;
      var last = books[books.length - 1], prev = books[books.length - 2];
      if (!last.dataset.angle) last.dataset.angle = (6 + Math.random() * 7).toFixed(1);
      if (last.classList.contains('pull')) return;
      var a = +last.dataset.angle * Math.PI / 180, W = last.offsetWidth, H = last.offsetHeight, Hn = prev.offsetHeight;
      // 以右下角為支點往左倒：左邊的書背剛好碰到前一本書的右上角
      var d = Math.min(H, (Hn - W * Math.sin(a)) / Math.cos(a));
      var dx = W * Math.cos(a) - W + d * Math.sin(a);
      last.classList.add('lean');
      last.style.setProperty('--lean-a', '-' + last.dataset.angle + 'deg');
      last.style.setProperty('--lean-dx', (dx - 2) + 'px');   // 減掉書與書之間的 2px 間隔，剛好貼著
    });
  }
  fit(); lean();
  if (document.fonts) document.fonts.ready.then(function () { fit(); lean(); });
  var resizeTimer;
  addEventListener('resize', function () { clearTimeout(resizeTimer); resizeTimer = setTimeout(function () { fit(); lean(); }, 120); });

  // 抽出來 → 翻到正面；再點一次：翻回去 → 放回原處
  var T_PULL = 300, T_TURN = 650;
  function step(book, dur, ease, fn) { book.querySelector('.box').style.transition = 'transform ' + dur + 'ms ' + ease; fn(); }
  function openBook(book) {
    book.dataset.busy = 1;
    step(book, T_PULL, 'cubic-bezier(.3,.6,.3,1)', function () { book.classList.add('pull'); });
    setTimeout(function () {
      step(book, T_TURN, 'cubic-bezier(.45,.05,.25,1)', function () { book.classList.add('open'); });
      book.querySelector('.face').setAttribute('aria-pressed', 'true');
      setTimeout(function () { delete book.dataset.busy; keepInView(book); }, T_TURN);
    }, T_PULL);
  }
  function closeBook(book) {
    book.dataset.busy = 1;
    step(book, T_TURN, 'cubic-bezier(.45,.05,.25,1)', function () { book.classList.remove('open'); });
    book.querySelector('.face').setAttribute('aria-pressed', 'false');
    setTimeout(function () {
      step(book, T_PULL, 'cubic-bezier(.5,0,.7,.4)', function () { book.classList.remove('pull', 'seen'); });
      setTimeout(function () { delete book.dataset.busy; }, T_PULL);
    }, T_TURN);
  }
  function keepInView(book) {
    var row = book.parentElement, r = book.getBoundingClientRect(), rr = row.getBoundingClientRect();
    if (r.right > rr.right - 12) row.scrollBy({ left: r.right - rr.right + 24, behavior: 'smooth' });
    if (r.left < rr.left + 12) row.scrollBy({ left: r.left - rr.left - 24, behavior: 'smooth' });
  }

  // 信紙／卡片
  var dlg = document.getElementById('letter'), paper = document.getElementById('paper'), lastTab = null;
  function openLetter(book, tab) {
    var isCard = book.classList.contains('white');
    paper.className = 'paper' + (isCard ? ' card' : '');
    var sheet = document.createElement('div');
    sheet.className = 'sheet';
    sheet.appendChild(book.querySelector('template').content.cloneNode(true));
    paper.replaceChildren(sheet);
    dlg.setAttribute('aria-label', book.querySelector('.face').getAttribute('aria-label'));
    paper.style.animation = 'none'; void paper.offsetHeight; paper.style.animation = '';
    lastTab = tab; book.classList.add('lifted', 'seen');
    setTimeout(function () { dlg.showModal(); }, 220);
  }

  dlg.addEventListener('close', function () {
    if (lastTab) { lastTab.closest('.book').classList.remove('lifted'); lastTab.focus({ preventScroll: true }); }
  });
  dlg.addEventListener('click', function (e) { if (e.target === dlg || e.target.closest('.x')) dlg.close(); });

  shelf.addEventListener('click', function (e) {
    var book = e.target.closest('.book');
    if (!book) return;
    var tab = e.target.closest('.tab');
    if (tab) return openLetter(book, tab);
    if (book.dataset.busy) return;
    if (book.classList.contains('open')) return closeBook(book);
    shelf.querySelectorAll('.book.open').forEach(function (o) { if (!o.dataset.busy) closeBook(o); });   // 一次只攤開一本
    openBook(book);
  });
})();
