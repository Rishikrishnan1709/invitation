/**
 * Chettinad Thirumanam — Core Interactive Features
 * 1. Live IST Countdown (7 February 2027, 10:00 AM IST)
 * 2. Add to Calendar (Google Calendar & .ics download without assuming an unconfirmed end time)
 * 3. Native Share Invitation & Clipboard Copy Fallback
 */
(function () {
  const TARGET_ISO = '2027-02-07T10:00:00+05:30';
  const INVITE_URL = 'https://naresh-devi-invitation.vercel.app/';

  /* ------------------------------------------------------------------------
     1. Live Countdown Timer
     ------------------------------------------------------------------------ */
  const daysEl = document.getElementById('cd-days');
  const hoursEl = document.getElementById('cd-hours');
  const minutesEl = document.getElementById('cd-minutes');
  const secondsEl = document.getElementById('cd-seconds');
  const statusEl = document.getElementById('countdown-status');

  function pad(num) {
    return String(Math.max(0, num)).padStart(2, '0');
  }

  function updateCountdown() {
    if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;
    const targetMs = new Date(TARGET_ISO).getTime();
    const nowMs = Date.now();
    const diff = targetMs - nowMs;

    if (diff <= 0) {
      daysEl.textContent = '00';
      hoursEl.textContent = '00';
      minutesEl.textContent = '00';
      secondsEl.textContent = '00';
      if (statusEl) {
        statusEl.hidden = false;
        statusEl.textContent = 'Today is the auspicious Wedding Reception — we await your warm presence!';
      }
      return;
    }

    const totalSec = Math.floor(diff / 1000);
    const days = Math.floor(totalSec / 86400);
    const hours = Math.floor((totalSec % 86400) / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;

    daysEl.textContent = pad(days);
    hoursEl.textContent = pad(hours);
    minutesEl.textContent = pad(minutes);
    secondsEl.textContent = pad(seconds);
  }

  updateCountdown();
  setInterval(updateCountdown, 1000);

  /* ------------------------------------------------------------------------
     2. Toast Helper
     ------------------------------------------------------------------------ */
  const toastEl = document.getElementById('toast');
  let toastTimer = null;

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.hidden = true;
    }, 3400);
  }

  /* ------------------------------------------------------------------------
     3. Add to Calendar Dropdown & .ics Export
     ------------------------------------------------------------------------ */
  const calBtn = document.getElementById('add-to-calendar-btn');
  const calMenu = document.getElementById('calendar-menu');
  const downloadIcsBtn = document.getElementById('download-ics-btn');

  if (calBtn && calMenu) {
    calBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = !calMenu.hidden;
      calMenu.hidden = isOpen;
      calBtn.setAttribute('aria-expanded', String(!isOpen));
    });

    document.addEventListener('click', (e) => {
      if (!calMenu.hidden && !calMenu.contains(e.target) && e.target !== calBtn) {
        calMenu.hidden = true;
        calBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !calMenu.hidden) {
        calMenu.hidden = true;
        calBtn.setAttribute('aria-expanded', 'false');
        calBtn.focus();
      }
    });
  }

  if (downloadIcsBtn) {
    downloadIcsBtn.addEventListener('click', () => {
      // Uses DTSTART in IST without asserting an unconfirmed end time
      const icsLines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Chettinad Thirumanam//Devi & Naresh//EN',
        'CALSCALE:GREGORIAN',
        'BEGIN:VEVENT',
        'UID:devi-naresh-reception-20270207@naresh-devi-invitation.vercel.app',
        'DTSTAMP:20261203T100000Z',
        'DTSTART;TZID=Asia/Kolkata:20270207T100000',
        'SUMMARY:Wedding Reception — Devi Thriambiga & Naresh',
        'DESCRIPTION:Wedding Reception of Dr. V. Devi Thriambiga & Er. S. Naresh (Sunday, 7th February 2027, 10:00 AM onwards).',
        'LOCATION:Peraringnar Anna Thirumana Maligai (AC Hall), Jambulingam Main Road, Peravallur, Chennai – 600082.',
        'URL:' + INVITE_URL,
        'END:VEVENT',
        'END:VCALENDAR'
      ];
      const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'Devi-Naresh-Wedding-Reception.ics';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      if (calMenu) calMenu.hidden = true;
      if (calBtn) calBtn.setAttribute('aria-expanded', 'false');
      showToast('Calendar invite downloaded');
    });
  }

  /* ------------------------------------------------------------------------
     4. Share Invitation (Native Mobile Share + Clipboard Fallback)
     ------------------------------------------------------------------------ */
  const shareBtn = document.getElementById('share-invitation-btn');

  async function copyLinkFallback(url) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(url);
        return true;
      } catch (_) {
        // Continue to textarea execCommand fallback
      }
    }
    const ta = document.createElement('textarea');
    ta.value = url;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    ta.setSelectionRange(0, url.length);
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('Clipboard copy unsupported');
    return true;
  }

  if (shareBtn) {
    shareBtn.addEventListener('click', async () => {
      const shareData = {
        title: 'Devi Thriambiga & Naresh — Wedding Reception',
        text: 'Cordially inviting you to the Wedding Reception of Dr. V. Devi Thriambiga & Er. S. Naresh on Sunday, 7th February 2027 (10:00 AM onwards) at Peraringnar Anna Thirumana Maligai (AC Hall), Peravallur, Chennai.',
        url: INVITE_URL
      };

      if (navigator.share) {
        try {
          await navigator.share(shareData);
          return;
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      try {
        await copyLinkFallback(INVITE_URL);
        showToast('Invitation link copied to clipboard');
      } catch (_) {
        showToast('Please copy the page link from your browser');
      }
    });
  }
})();

