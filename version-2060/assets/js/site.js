(function () {
  function ready(callback) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", callback);
    } else {
      callback();
    }
  }

  function hideBrokenImages() {
    document.querySelectorAll("img").forEach(function (image) {
      image.addEventListener("error", function () {
        image.classList.add("image-hidden");
      });
    });
  }

  function mobileMenu() {
    var toggle = document.querySelector("[data-mobile-toggle]");
    var menu = document.querySelector("[data-mobile-menu]");
    if (!toggle || !menu) {
      return;
    }
    toggle.addEventListener("click", function () {
      menu.classList.toggle("is-open");
    });
  }

  function headerSearch() {
    document.querySelectorAll("[data-header-search]").forEach(function (form) {
      form.addEventListener("submit", function (event) {
        event.preventDefault();
        var input = form.querySelector("input");
        var keyword = input ? input.value.trim() : "";
        var target = "./search.html";
        if (keyword) {
          target += "?q=" + encodeURIComponent(keyword);
        }
        window.location.href = target;
      });
    });
  }

  function heroCarousel() {
    var hero = document.querySelector("[data-hero]");
    if (!hero) {
      return;
    }
    var slides = Array.prototype.slice.call(hero.querySelectorAll(".hero-slide"));
    var dots = Array.prototype.slice.call(hero.querySelectorAll(".hero-dot"));
    var prev = hero.querySelector("[data-hero-prev]");
    var next = hero.querySelector("[data-hero-next]");
    var index = 0;
    var timer;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5000);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
      }
    }

    if (prev) {
      prev.addEventListener("click", function () {
        show(index - 1);
        start();
      });
    }
    if (next) {
      next.addEventListener("click", function () {
        show(index + 1);
        start();
      });
    }
    dots.forEach(function (dot, dotIndex) {
      dot.addEventListener("click", function () {
        show(dotIndex);
        start();
      });
    });
    hero.addEventListener("mouseenter", stop);
    hero.addEventListener("mouseleave", start);
    show(0);
    start();
  }

  function filterCards() {
    var roots = document.querySelectorAll("[data-filter-root]");
    roots.forEach(function (root) {
      var keywordInput = root.querySelector("[data-filter-keyword]");
      var yearSelect = root.querySelector("[data-filter-year]");
      var genreSelect = root.querySelector("[data-filter-genre]");
      var cards = Array.prototype.slice.call(root.querySelectorAll("[data-card]"));
      var empty = root.querySelector("[data-empty]");

      function apply() {
        var keyword = keywordInput ? keywordInput.value.trim().toLowerCase() : "";
        var year = yearSelect ? yearSelect.value : "";
        var genre = genreSelect ? genreSelect.value : "";
        var visible = 0;

        cards.forEach(function (card) {
          var haystack = [
            card.getAttribute("data-title"),
            card.getAttribute("data-region"),
            card.getAttribute("data-type"),
            card.getAttribute("data-genre"),
            card.getAttribute("data-tags")
          ].join(" ").toLowerCase();
          var matchKeyword = !keyword || haystack.indexOf(keyword) !== -1;
          var matchYear = !year || card.getAttribute("data-year") === year;
          var matchGenre = !genre || haystack.indexOf(genre.toLowerCase()) !== -1;
          var matched = matchKeyword && matchYear && matchGenre;
          card.style.display = matched ? "" : "none";
          if (matched) {
            visible += 1;
          }
        });

        if (empty) {
          empty.style.display = visible ? "none" : "block";
        }
      }

      [keywordInput, yearSelect, genreSelect].forEach(function (control) {
        if (control) {
          control.addEventListener("input", apply);
          control.addEventListener("change", apply);
        }
      });
      apply();
    });
  }

  function runSearchPage() {
    var root = document.querySelector("[data-search-page]");
    if (!root || !window.SearchMovies) {
      return;
    }
    var input = root.querySelector("[data-search-input]");
    var button = root.querySelector("[data-search-button]");
    var results = root.querySelector("[data-search-results]");
    var empty = root.querySelector("[data-search-empty]");
    var params = new URLSearchParams(window.location.search);
    var query = params.get("q") || "";

    function makeCard(movie) {
      return [
        '<article class="movie-card" data-card>',
        '<a href="' + movie.file + '" class="movie-card-link">',
        '<div class="poster">',
        '<img src="' + movie.cover + '" alt="' + escapeHtml(movie.title) + '" loading="lazy">',
        '<span class="badge">' + escapeHtml(movie.year) + '</span>',
        '<span class="play-chip">▶</span>',
        '</div>',
        '<div class="movie-card-body">',
        '<h3>' + escapeHtml(movie.title) + '</h3>',
        '<p>' + escapeHtml(movie.oneLine) + '</p>',
        '<div class="card-meta">',
        '<span>' + escapeHtml(movie.region) + '</span>',
        '<span>' + escapeHtml(movie.type) + '</span>',
        '</div>',
        '</div>',
        '</a>',
        '</article>'
      ].join("");
    }

    function escapeHtml(value) {
      return String(value || "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    }

    function search() {
      var keyword = input ? input.value.trim().toLowerCase() : "";
      var selected = window.SearchMovies.filter(function (movie) {
        if (!keyword) {
          return true;
        }
        var haystack = [
          movie.title,
          movie.region,
          movie.type,
          movie.genre,
          movie.tags,
          movie.oneLine
        ].join(" ").toLowerCase();
        return haystack.indexOf(keyword) !== -1;
      }).slice(0, 96);

      if (results) {
        results.innerHTML = selected.map(makeCard).join("");
      }
      if (empty) {
        empty.style.display = selected.length ? "none" : "block";
      }
      hideBrokenImages();
    }

    if (input) {
      input.value = query;
      input.addEventListener("input", search);
    }
    if (button) {
      button.addEventListener("click", search);
    }
    search();
  }

  ready(function () {
    hideBrokenImages();
    mobileMenu();
    headerSearch();
    heroCarousel();
    filterCards();
    runSearchPage();
  });
})();
