var MoviePlayer = (function () {
  function setup(options) {
    var video = document.getElementById(options.id);
    var trigger = document.getElementById(options.trigger);
    var source = options.source;
    var loaded = false;
    var hls;

    function begin() {
      if (trigger) {
        trigger.classList.add("is-hidden");
      }
      if (!loaded) {
        loaded = true;
        if (video.canPlayType("application/vnd.apple.mpegurl")) {
          video.src = source;
        } else if (window.Hls && window.Hls.isSupported()) {
          hls = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hls.loadSource(source);
          hls.attachMedia(video);
          hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
            playVideo();
          });
        } else {
          video.src = source;
        }
      }
      playVideo();
    }

    function playVideo() {
      var result = video.play();
      if (result && typeof result.catch === "function") {
        result.catch(function () {});
      }
    }

    if (trigger) {
      trigger.addEventListener("click", begin);
    }
    if (video) {
      video.addEventListener("click", function () {
        if (video.paused) {
          begin();
        }
      });
      video.addEventListener("play", function () {
        if (trigger) {
          trigger.classList.add("is-hidden");
        }
      });
    }

    window.addEventListener("pagehide", function () {
      if (hls && typeof hls.destroy === "function") {
        hls.destroy();
      }
    });
  }

  return {
    setup: setup
  };
})();
