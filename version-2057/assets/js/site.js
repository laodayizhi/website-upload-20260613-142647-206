(function () {
  const toggle = document.querySelector('.mobile-toggle');
  const mobileNav = document.querySelector('.mobile-nav');

  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      const isOpen = mobileNav.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', String(isOpen));
    });
  }

  const slides = Array.from(document.querySelectorAll('.hero-slide'));
  const dots = Array.from(document.querySelectorAll('[data-hero-dot]'));
  const prev = document.querySelector('[data-hero-prev]');
  const next = document.querySelector('[data-hero-next]');
  let active = slides.findIndex(function (slide) {
    return slide.classList.contains('is-active');
  });

  if (active < 0) {
    active = 0;
  }

  function showSlide(index) {
    if (!slides.length) {
      return;
    }

    active = (index + slides.length) % slides.length;

    slides.forEach(function (slide, i) {
      slide.classList.toggle('is-active', i === active);
    });

    dots.forEach(function (dot, i) {
      dot.classList.toggle('is-active', i === active);
    });
  }

  if (slides.length) {
    prev && prev.addEventListener('click', function () {
      showSlide(active - 1);
    });

    next && next.addEventListener('click', function () {
      showSlide(active + 1);
    });

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        showSlide(Number(dot.getAttribute('data-hero-dot')) || 0);
      });
    });

    window.setInterval(function () {
      showSlide(active + 1);
    }, 5200);
  }

  function normalize(value) {
    return String(value || '').trim().toLowerCase();
  }

  document.querySelectorAll('[data-filter-scope]').forEach(function (panel) {
    const input = panel.querySelector('[data-filter-input]');
    const year = panel.querySelector('[data-year-filter]');
    const type = panel.querySelector('[data-type-filter]');
    const section = panel.nextElementSibling || document;
    const cards = Array.from(section.querySelectorAll('.searchable-card'));

    function applyFilter() {
      const keyword = normalize(input && input.value);
      const yearValue = normalize(year && year.value);
      const typeValue = normalize(type && type.value);

      cards.forEach(function (card) {
        const haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-tags'),
          card.textContent
        ].join(' '));
        const matchedKeyword = !keyword || haystack.indexOf(keyword) !== -1;
        const matchedYear = !yearValue || normalize(card.getAttribute('data-year')) === yearValue;
        const matchedType = !typeValue || normalize(card.getAttribute('data-type')) === typeValue;
        card.classList.toggle('is-filter-hidden', !(matchedKeyword && matchedYear && matchedType));
      });
    }

    [input, year, type].forEach(function (control) {
      control && control.addEventListener('input', applyFilter);
      control && control.addEventListener('change', applyFilter);
    });
  });

  const globalInput = document.getElementById('global-search-input');
  const globalYear = document.getElementById('global-year-filter');
  const globalType = document.getElementById('global-type-filter');
  const globalResults = document.getElementById('global-search-results');

  function escapeHtml(value) {
    return String(value || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }

  function renderGlobalSearch() {
    if (!globalResults || !Array.isArray(window.searchCatalog)) {
      return;
    }

    const keyword = normalize(globalInput && globalInput.value);
    const yearValue = normalize(globalYear && globalYear.value);
    const typeValue = normalize(globalType && globalType.value);

    const matched = window.searchCatalog.filter(function (item) {
      const haystack = normalize([
        item.title,
        item.region,
        item.genre,
        item.type,
        item.year,
        item.tags,
        item.oneLine
      ].join(' '));
      const okKeyword = !keyword || haystack.indexOf(keyword) !== -1;
      const okYear = !yearValue || normalize(item.year) === yearValue;
      const okType = !typeValue || normalize(item.type) === typeValue;
      return okKeyword && okYear && okType;
    }).slice(0, 120);

    if (!matched.length) {
      globalResults.innerHTML = '<div class="empty-result">没有找到匹配的影片</div>';
      return;
    }

    globalResults.innerHTML = matched.map(function (item) {
      const tags = String(item.tags || '').split(' ').filter(Boolean).slice(0, 5).map(function (tag) {
        return '<span>' + escapeHtml(tag) + '</span>';
      }).join('');

      return '<article class="movie-card searchable-card" data-title="' + escapeHtml(item.title) + '" data-year="' + escapeHtml(item.year) + '" data-type="' + escapeHtml(item.type) + '" data-tags="' + escapeHtml(item.tags) + '">' +
        '<a href="./' + escapeHtml(item.file) + '" class="poster-wrap">' +
          '<img src="./' + escapeHtml(item.cover) + '.jpg" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
          '<span class="play-pill">播放</span>' +
        '</a>' +
        '<div class="movie-card-body">' +
          '<div class="meta-line"><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.type) + '</span><span>' + escapeHtml(item.genre) + '</span></div>' +
          '<h3><a href="./' + escapeHtml(item.file) + '">' + escapeHtml(item.title) + '</a></h3>' +
          '<p>' + escapeHtml(item.oneLine) + '</p>' +
          '<div class="tag-list">' + tags + '</div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  [globalInput, globalYear, globalType].forEach(function (control) {
    control && control.addEventListener('input', renderGlobalSearch);
    control && control.addEventListener('change', renderGlobalSearch);
  });

  if (globalResults && Array.isArray(window.searchCatalog)) {
    renderGlobalSearch();
  }
})();
