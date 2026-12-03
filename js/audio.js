/**
 * Traditional Mangala Isai Audio Controller
 * Starts playback only after explicit user interaction (e.g., Open Invitation or Music Toggle).
 */
(function () {
  const audio = document.getElementById('bg-audio');
  const toggleBtn = document.getElementById('music-toggle');
  const labelEl = document.getElementById('music-label');

  if (!audio || !toggleBtn || !labelEl) return;

  let isPlaying = false;
  let fadeTimer = null;
  const TARGET_VOLUME = 0.42;

  function setUIState(playing) {
    isPlaying = playing;
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute(
      'aria-label',
      playing ? 'Pause traditional South Indian music' : 'Play traditional South Indian music'
    );
    labelEl.textContent = playing ? 'Pause Music' : 'Play Music';
  }

  function fadeVolume(to, onComplete) {
    if (fadeTimer) clearInterval(fadeTimer);
    const step = (to - audio.volume) / 14;
    let ticks = 0;
    fadeTimer = setInterval(() => {
      ticks += 1;
      const nextVol = Math.max(0, Math.min(1, audio.volume + step));
      audio.volume = nextVol;
      if (ticks >= 14) {
        clearInterval(fadeTimer);
        fadeTimer = null;
        audio.volume = to;
        if (onComplete) onComplete();
      }
    }, 45);
  }

  async function startMusic() {
    if (isPlaying) return;
    try {
      audio.volume = 0.02;
      await audio.play();
      setUIState(true);
      fadeVolume(TARGET_VOLUME);
    } catch (_) {
      // Browser blocked autoplay or audio unavailable; button remains ready for manual tap
      setUIState(false);
    }
  }

  function pauseMusic() {
    if (!isPlaying) return;
    fadeVolume(0, () => {
      audio.pause();
      setUIState(false);
    });
  }

  toggleBtn.addEventListener('click', () => {
    if (isPlaying) {
      pauseMusic();
    } else {
      startMusic();
    }
  });

  // Expose controlled start helper for the Open Invitation interaction
  window.ChettinadAudio = {
    startAfterInteraction: startMusic,
    pause: pauseMusic,
    isPlaying: () => isPlaying
  };
})();

