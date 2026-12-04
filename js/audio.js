/**
 * Wedding Music Controller — Vachindamma2
 * Starts playback only after explicit user interaction (Open Invitation or Music Toggle).
 */
(function () {
  const audio = document.getElementById('bg-audio');
  const toggleBtn = document.getElementById('music-toggle');
  const labelEl = document.getElementById('music-label');

  if (!audio || !toggleBtn || !labelEl) return;

  let isPlaying = false;
  let fadeTimer = null;
  const TARGET_VOLUME = 0.55;

  function setUIState(playing) {
    isPlaying = playing;
    toggleBtn.classList.toggle('is-playing', playing);
    toggleBtn.setAttribute('aria-pressed', String(playing));
    toggleBtn.setAttribute(
      'aria-label',
      playing ? 'Pause wedding background music' : 'Play wedding background music'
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
      audio.volume = 0.04;
      await audio.play();
      setUIState(true);
      fadeVolume(TARGET_VOLUME);
    } catch (_) {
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

  window.ChettinadAudio = {
    startAfterInteraction: startMusic,
    pause: pauseMusic,
    isPlaying: () => isPlaying
  };
})();

