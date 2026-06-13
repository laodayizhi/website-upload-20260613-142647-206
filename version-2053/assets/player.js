(function () {
  var panels = Array.prototype.slice.call(document.querySelectorAll('[data-player]'));

  panels.forEach(function (panel) {
    var video = panel.querySelector('video');
    var button = panel.querySelector('.player-overlay');
    var address = video ? video.getAttribute('data-video') : '';
    var initialized = false;
    var hlsInstance = null;
    var waiting = false;

    if (!video || !button || !address) {
      return;
    }

    function startVideo() {
      panel.classList.add('is-playing');
      button.hidden = true;
      video.controls = true;
      var promise = video.play();
      if (promise && typeof promise.catch === 'function') {
        promise.catch(function () {
          button.hidden = false;
          panel.classList.remove('is-playing');
        });
      }
    }

    function attachVideo(callback) {
      if (initialized) {
        callback();
        return;
      }

      if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = address;
        initialized = true;
        callback();
        return;
      }

      if (window.Hls && window.Hls.isSupported()) {
        hlsInstance = new window.Hls({ enableWorker: true, lowLatencyMode: true });
        hlsInstance.loadSource(address);
        hlsInstance.attachMedia(video);
        hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
          initialized = true;
          if (waiting) {
            waiting = false;
            callback();
          }
        });
        hlsInstance.on(window.Hls.Events.ERROR, function (eventName, data) {
          if (data && data.fatal && hlsInstance) {
            if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              hlsInstance.startLoad();
            } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              hlsInstance.recoverMediaError();
            }
          }
        });
        waiting = true;
        return;
      }

      video.src = address;
      initialized = true;
      callback();
    }

    function handlePlay() {
      attachVideo(startVideo);
    }

    button.addEventListener('click', handlePlay);
    video.addEventListener('click', function () {
      if (video.paused) {
        handlePlay();
      }
    });
  });
})();
