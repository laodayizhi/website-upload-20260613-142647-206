(function () {
  function ready(fn) {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", fn);
    } else {
      fn();
    }
  }

  ready(function () {
    var header = document.querySelector("[data-header]");
    var menuToggle = document.querySelector("[data-menu-toggle]");
    var mobileNav = document.querySelector("[data-mobile-nav]");

    function updateHeader() {
      if (!header) return;
      header.classList.toggle("is-scrolled", window.scrollY > 12);
    }

    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });

    if (menuToggle && mobileNav) {
      menuToggle.addEventListener("click", function () {
        mobileNav.classList.toggle("is-open");
      });
    }

    var slides = Array.prototype.slice.call(document.querySelectorAll("[data-hero-slide]"));
    var dots = Array.prototype.slice.call(document.querySelectorAll("[data-hero-dot]"));
    var prev = document.querySelector("[data-hero-prev]");
    var next = document.querySelector("[data-hero-next]");
    var current = 0;
    var timer = null;

    function showSlide(index) {
      if (!slides.length) return;
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle("is-active", slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === current);
      });
    }

    function startSlider() {
      if (slides.length < 2) return;
      stopSlider();
      timer = window.setInterval(function () {
        showSlide(current + 1);
      }, 5200);
    }

    function stopSlider() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (slides.length) {
      dots.forEach(function (dot) {
        dot.addEventListener("click", function () {
          var index = Number(dot.getAttribute("data-hero-dot"));
          showSlide(index);
          startSlider();
        });
      });

      if (prev) {
        prev.addEventListener("click", function () {
          showSlide(current - 1);
          startSlider();
        });
      }

      if (next) {
        next.addEventListener("click", function () {
          showSlide(current + 1);
          startSlider();
        });
      }

      startSlider();
    }

    var filterPanel = document.querySelector("[data-filter-panel]");
    var filterList = document.querySelector("[data-filter-list]");
    var emptyState = document.querySelector("[data-empty-state]");

    if (filterPanel && filterList) {
      var filterButtons = Array.prototype.slice.call(filterPanel.querySelectorAll("[data-card-filter]"));
      var filterItems = Array.prototype.slice.call(filterList.querySelectorAll(".movie-card"));

      filterButtons.forEach(function (button) {
        button.addEventListener("click", function () {
          var value = button.getAttribute("data-card-filter");
          var visible = 0;

          filterButtons.forEach(function (item) {
            item.classList.toggle("is-active", item === button);
          });

          filterItems.forEach(function (item) {
            var match = value === "all" || item.getAttribute("data-kind") === value;
            item.hidden = !match;
            if (match) visible += 1;
          });

          if (emptyState) {
            emptyState.hidden = visible !== 0;
          }
        });
      });
    }

    var searchForm = document.querySelector("[data-search-form]");
    var searchInput = document.querySelector("[data-search-input]");
    var searchResults = document.querySelector("[data-search-results]");
    var searchMeta = document.querySelector("[data-search-meta]");

    function runSearch(query) {
      if (!searchResults) return;
      var value = (query || "").trim().toLowerCase();
      var items = Array.prototype.slice.call(searchResults.querySelectorAll(".search-item"));
      var total = 0;

      searchResults.classList.toggle("has-query", value.length > 0);

      items.forEach(function (item) {
        var haystack = [
          item.getAttribute("data-title") || "",
          item.getAttribute("data-keywords") || ""
        ].join(" ").toLowerCase();
        var match = value.length > 0 && haystack.indexOf(value) !== -1;
        item.classList.toggle("is-visible", match);
        if (match) total += 1;
      });

      if (searchMeta) {
        searchMeta.textContent = value ? "找到 " + total + " 部相关内容" : "请输入关键词开始查找";
      }
    }

    if (searchForm && searchInput) {
      var params = new URLSearchParams(window.location.search);
      var initial = params.get("q") || "";
      if (initial) {
        searchInput.value = initial;
        runSearch(initial);
      }

      searchForm.addEventListener("submit", function (event) {
        event.preventDefault();
        runSearch(searchInput.value);
      });

      searchInput.addEventListener("input", function () {
        runSearch(searchInput.value);
      });
    }

    Array.prototype.slice.call(document.querySelectorAll("[data-player]")).forEach(function (player) {
      var video = player.querySelector("video");
      var playButton = player.querySelector("[data-play-button]");
      var message = player.querySelector("[data-player-message]");
      if (!video) return;

      var stream = video.getAttribute("data-stream");
      if (!stream) return;

      function setMessage(text) {
        if (message) {
          message.textContent = text || "";
        }
      }

      function attachStream() {
        if (video.getAttribute("data-attached") === "true") return;
        video.setAttribute("data-attached", "true");

        if (window.Hls && window.Hls.isSupported && window.Hls.isSupported()) {
          var hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hls.loadSource(stream);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.ERROR, function (event, data) {
            if (!data || !data.fatal) return;
            if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              setMessage("网络连接异常，正在重试");
              hls.startLoad();
            } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              setMessage("播放暂时中断，正在恢复");
              hls.recoverMediaError();
            } else {
              setMessage("视频暂时无法播放");
              hls.destroy();
            }
          });
        } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = stream;
        } else {
          video.src = stream;
        }
      }

      function playVideo() {
        attachStream();
        var playPromise = video.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function () {
            setMessage("请再次点击播放");
          });
        }
      }

      if (playButton) {
        playButton.addEventListener("click", playVideo);
      }

      video.addEventListener("play", function () {
        if (playButton) {
          playButton.classList.add("is-hidden");
        }
        setMessage("");
      });

      video.addEventListener("pause", function () {
        if (playButton && video.currentTime === 0) {
          playButton.classList.remove("is-hidden");
        }
      });

      video.addEventListener("click", function () {
        if (video.paused) {
          playVideo();
        }
      });
    });
  });
})();
