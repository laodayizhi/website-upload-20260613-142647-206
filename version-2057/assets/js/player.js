(function () {
  const video = document.getElementById('movie-player');
  const cover = document.getElementById('player-cover');
  const button = document.getElementById('player-button');

  if (!video || typeof videoStreamUrl === 'undefined') {
    return;
  }

  let hls = null;
  let started = false;

  function playVideo() {
    if (cover) {
      cover.classList.add('is-hidden');
    }

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      if (video.src !== videoStreamUrl) {
        video.src = videoStreamUrl;
      }
      video.play().catch(function () {});
      started = true;
      return;
    }

    if (window.Hls && window.Hls.isSupported()) {
      if (!hls) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(videoStreamUrl);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.MANIFEST_PARSED, function () {
          video.play().catch(function () {});
        });
      } else {
        video.play().catch(function () {});
      }
      started = true;
      return;
    }

    if (video.src !== videoStreamUrl) {
      video.src = videoStreamUrl;
    }
    video.play().catch(function () {});
    started = true;
  }

  if (button) {
    button.addEventListener('click', function (event) {
      event.preventDefault();
      event.stopPropagation();
      playVideo();
    });
  }

  if (cover) {
    cover.addEventListener('click', playVideo);
    cover.addEventListener('keydown', function (event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        playVideo();
      }
    });
  }

  video.addEventListener('click', function () {
    if (!started || video.paused) {
      playVideo();
    }
  });
})();
