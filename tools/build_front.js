const https = require('https');
const fs = require('fs');
const path = require('path');

const fonts = [
  { name: 'cabin-500', url: 'https://fonts.gstatic.com/s/cabin/v35/u-4X0qWljRw-PfU81xCKCpdpbgZJl6XFpfEd7eA9BIxxkW-EL7E.ttf', family: 'Cabin', weight: '500' },
  { name: 'cabin-600', url: 'https://fonts.gstatic.com/s/cabin/v35/u-4X0qWljRw-PfU81xCKCpdpbgZJl6XFpfEd7eA9BIxxkYODL7E.ttf', family: 'Cabin', weight: '600' },
  { name: 'cabin-700', url: 'https://fonts.gstatic.com/s/cabin/v35/u-4X0qWljRw-PfU81xCKCpdpbgZJl6XFpfEd7eA9BIxxkbqDL7E.ttf', family: 'Cabin', weight: '700' },
  { name: 'dm-mono-500', url: 'https://fonts.gstatic.com/s/dmmono/v16/aFTR7PB1QTsUX8KYvumzIYQ.ttf', family: 'DM Mono', weight: '500' },
  { name: 'fredoka-500', url: 'https://fonts.gstatic.com/s/fredoka/v17/X7nP4b87HvSqjb_WIi2yDCRwoQ_k7367_B-i2yQag0-mac3OwyLMFg.ttf', family: 'Fredoka', weight: '500' },
  { name: 'fredoka-600', url: 'https://fonts.gstatic.com/s/fredoka/v17/X7nP4b87HvSqjb_WIi2yDCRwoQ_k7367_B-i2yQag0-mac3OLyXMFg.ttf', family: 'Fredoka', weight: '600' },
  { name: 'fredoka-700', url: 'https://fonts.gstatic.com/s/fredoka/v17/X7nP4b87HvSqjb_WIi2yDCRwoQ_k7367_B-i2yQag0-mac3OFiXMFg.ttf', family: 'Fredoka', weight: '700' },
  { name: 'material-symbols', url: 'https://fonts.gstatic.com/l/font?kit=kJF1BvYX7BgnkSrUwT8OhrdQw4oELdPIeeII9v6oDMzByHX9rA6RzaxHMPdY43zj-jCxv3fzvRNU22ZXGJpEpjC_1v-p_4MrImHCIJIZrDCvHOemdc4kzUNIvLJw9t-R8sC-Ev4rdSZHB8-IGZ6Kg96Jgt4lyMkKV307Lf0uQA&skey=b8dc2088854b122f&v=v389', family: 'Material Symbols Outlined', weight: '400' }
];

async function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, (res) => {
      let data = [];
      res.on('data', chunk => data.push(chunk));
      res.on('end', () => resolve(Buffer.concat(data)));
      res.on('error', reject);
    });
  });
}

async function build() {
  console.log('Building CSS and HTML...');
  
  // 1. Run tailwind css build
  const { execSync } = require('child_process');
  execSync('npx @tailwindcss/cli -i tools/input.css -o tools/output.css --minify', { stdio: 'inherit' });
  const tailwindCss = fs.readFileSync('tools/output.css', 'utf8');

  // 2. Download fonts and convert to base64
  let fontFaces = '';
  for (const f of fonts) {
    console.log(`Downloading ${f.name}...`);
    const buf = await download(f.url);
    const b64 = buf.toString('base64');
    const format = f.name === 'material-symbols' ? 'truetype' : 'truetype'; // or truetype
    fontFaces += `
@font-face {
  font-family: '${f.family}';
  font-style: normal;
  font-weight: ${f.weight};
  font-display: swap;
  src: url(data:font/truetype;charset=utf-8;base64,${b64}) format('truetype');
}
`;
  }

  // Material symbols base class definition
  const materialSymbolsCss = `
.material-symbols-outlined {
  font-family: 'Material Symbols Outlined';
  font-weight: normal;
  font-style: normal;
  font-size: 24px;
  line-height: 1;
  letter-spacing: normal;
  text-transform: none;
  display: inline-block;
  white-space: nowrap;
  word-wrap: normal;
  direction: ltr;
  -webkit-font-smoothing: antialiased;
}
`;

  const customCss = `
    .dot-canvas {
      background-image: radial-gradient(#CEC5B9 1.35px, transparent 1.35px);
      background-size: 20px 20px;
    }
    .tactile-card {
      box-shadow: 4px 4px 0 #1F1B14;
    }
    .tactile-btn {
      box-shadow: 0 4px 0 #1F1B14;
    }
    .tactile-btn:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 5px 0 #1F1B14;
    }
    .tactile-btn:active:not(:disabled) {
      transform: translateY(3px);
      box-shadow: 0 1px 0 #1F1B14;
    }
    .tactile-chip {
      box-shadow: 0 3px 0 #1F1B14;
    }
    .tactile-chip:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 4px 0 #1F1B14;
    }
    .tactile-chip:active:not(:disabled) {
      transform: translateY(2px);
      box-shadow: 0 1px 0 #1F1B14;
    }
    .tactile-card-interactive {
      box-shadow: 0 4px 0 #1F1B14;
    }
    .tactile-card-interactive:hover {
      transform: translateY(-2px);
      box-shadow: 0 6px 0 #1F1B14;
    }
    .tactile-card-interactive:active {
      transform: translateY(2px);
      box-shadow: 0 2px 0 #1F1B14;
    }
    /* Remove native number input spinners */
    input[type="number"]::-webkit-inner-spin-button,
    input[type="number"]::-webkit-outer-spin-button {
      -webkit-appearance: none;
      margin: 0;
    }
    input[type="number"] {
      -moz-appearance: textfield;
    }
  `;

  // 3. Assemble index.html
  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Easy Scheduler</title>
  <style>
${fontFaces}
${materialSymbolsCss}
${tailwindCss}
${customCss}
  </style>
</head>
<body class="bg-light-surface text-light-on-surface font-body antialiased select-none">
  <div class="dot-canvas min-h-screen w-full flex items-center justify-center p-gutter-md">
    <main class="w-full max-w-md flex flex-col gap-gutter-md">

      <!-- App Header -->
      <header class="flex items-center justify-between gap-gutter-md px-1">
        <div class="flex items-center gap-gutter-md">
          <div id="repo-logo" class="tactile-chip flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-light-outline bg-brand-coral text-ink cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline" role="link" tabindex="0" aria-label="Open Easy Scheduler on GitHub" title="Easy Scheduler on GitHub">
            <span class="material-symbols-outlined text-headline-md" aria-hidden="true">schedule</span>
          </div>
          <div class="flex flex-col">
            <h1 class="font-headline text-headline-md text-light-on-surface tracking-tight whitespace-nowrap">Easy Scheduler</h1>
            <p class="font-body text-label-sm text-light-on-surface-variant">Simple actions. Perfect timing.</p>
          </div>
        </div>

        <div id="header-badge" class="inline-flex items-center gap-1.5 rounded-full border-2 border-light-outline bg-light-surface-container-lowest px-3 py-1.5 text-light-on-surface">
          <span id="header-dot" class="h-2.5 w-2.5 rounded-full bg-light-outline-variant"></span>
          <span id="header-badge-text" class="font-body text-label-sm">Ready</span>
        </div>
      </header>

      <!-- Main Utility Surface -->
      <section class="tactile-card rounded-xl border-2 border-light-outline bg-light-surface-container-lowest p-gutter-lg flex flex-col gap-gutter-lg">
        <!-- Time (minutes) Section -->
        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-baseline justify-between gap-gutter-sm">
            <h2 class="font-headline text-headline-md text-light-on-surface">Time</h2>
            <span id="eta-label" class="font-body text-label-sm text-light-on-surface-variant tabular-nums">In 30 minutes</span>
          </div>

          <!-- Tactile Stepper + Numeric Display -->
          <div class="rounded-lg bg-light-surface-container-low p-gutter-md flex items-center justify-between gap-gutter-md">
            <button id="btn-minus" type="button" aria-label="Decrease 5 minutes" class="tactile-btn inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-light-outline bg-light-surface-container-lowest text-light-on-surface transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">remove</span>
            </button>

            <label class="flex flex-col items-center gap-0.5 flex-1">
              <div class="flex items-baseline justify-center gap-1.5">
                <input id="minutes-input" type="number" value="30" min="1" max="1440" aria-label="Time in minutes" class="w-16 border-0 bg-transparent p-0 text-center font-mono text-mono-lg text-light-on-surface tabular-nums focus:ring-0">
                <span class="font-body text-title-md text-light-on-surface-variant">min</span>
              </div>
            </label>

            <button id="btn-plus" type="button" aria-label="Increase 5 minutes" class="tactile-btn inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-md border-2 border-light-outline bg-light-surface-container-lowest text-light-on-surface transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="material-symbols-outlined text-title-md" aria-hidden="true">add</span>
            </button>
          </div>

          <!-- Quick Preset Chips -->
          <div class="grid grid-cols-4 gap-gutter-sm" role="group" aria-label="Time presets">
            <button data-preset="15" aria-pressed="false" type="button" class="preset-chip tactile-chip inline-flex items-center justify-center rounded-full border-2 border-light-outline bg-light-surface-container-low px-2.5 py-2 text-light-on-surface transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="font-mono text-label-lg tabular-nums whitespace-nowrap">15 min</span>
            </button>

            <button data-preset="30" aria-pressed="true" type="button" class="preset-chip tactile-chip inline-flex items-center justify-center rounded-full border-2 border-light-outline bg-brand-coral px-2.5 py-2 text-ink transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="font-mono text-label-lg tabular-nums whitespace-nowrap">30 min</span>
            </button>

            <button data-preset="60" aria-pressed="false" type="button" class="preset-chip tactile-chip inline-flex items-center justify-center rounded-full border-2 border-light-outline bg-light-surface-container-low px-2.5 py-2 text-light-on-surface transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="font-mono text-label-lg tabular-nums whitespace-nowrap">60 min</span>
            </button>

            <button data-preset="120" aria-pressed="false" type="button" class="preset-chip tactile-chip inline-flex items-center justify-center rounded-full border-2 border-light-outline bg-light-surface-container-low px-2.5 py-2 text-light-on-surface transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <span class="font-mono text-label-lg tabular-nums whitespace-nowrap">120 min</span>
            </button>
          </div>
        </div>

        <!-- Subtle Divider -->
        <div class="h-px w-full bg-light-surface-container-highest" aria-hidden="true"></div>

        <!-- Action Section -->
        <div class="flex flex-col gap-gutter-md">
          <div class="flex items-baseline justify-between gap-gutter-sm">
            <h2 class="font-headline text-headline-md text-light-on-surface">Action</h2>
            <span class="font-body text-label-sm text-light-on-surface-variant">Click to schedule</span>
          </div>

          <div class="grid grid-cols-2 gap-gutter-sm">
            <!-- Shut down -->
            <button type="button" data-action="Shut down" class="action-card tactile-card-interactive rounded-md border-2 border-light-outline bg-light-surface-container-lowest p-3 flex items-center gap-2.5 text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-2 border-light-outline bg-brand-coral text-ink">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">power_settings_new</span>
              </div>
              <span class="font-body text-title-md text-light-on-surface">Shut down</span>
            </button>

            <!-- Restart -->
            <button type="button" data-action="Restart" class="action-card tactile-card-interactive rounded-md border-2 border-light-outline bg-light-surface-container-lowest p-3 flex items-center gap-2.5 text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-2 border-light-outline bg-brand-gold text-ink">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">restart_alt</span>
              </div>
              <span class="font-body text-title-md text-light-on-surface">Restart</span>
            </button>

            <!-- Sleep -->
            <button type="button" data-action="Sleep" class="action-card tactile-card-interactive rounded-md border-2 border-light-outline bg-light-surface-container-lowest p-3 flex items-center gap-2.5 text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-2 border-light-outline bg-brand-mint text-ink">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">dark_mode</span>
              </div>
              <span class="font-body text-title-md text-light-on-surface">Sleep</span>
            </button>

            <!-- Lock -->
            <button type="button" data-action="Lock" class="action-card tactile-card-interactive rounded-md border-2 border-light-outline bg-light-surface-container-lowest p-3 flex items-center gap-2.5 text-left transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
              <div class="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border-2 border-light-outline bg-light-inverse-surface text-light-inverse-on-surface">
                <span class="material-symbols-outlined text-title-md" aria-hidden="true">lock</span>
              </div>
              <span class="font-body text-title-md text-light-on-surface">Lock</span>
            </button>
          </div>
        </div>
      </section>

      <!-- Bottom Status & Cancel Bar -->
      <footer class="flex flex-col gap-gutter-md">
        <div id="status-banner" class="rounded-lg border-2 border-light-outline-variant bg-light-surface-container px-gutter-md py-3.5 flex items-center justify-between gap-gutter-md">
          <div class="flex items-center gap-2.5">
            <span id="status-icon" class="material-symbols-outlined text-title-md text-light-on-surface-variant" aria-hidden="true">schedule</span>
            <span id="status-text" class="font-body text-body-md text-light-on-surface-variant">No active schedule</span>
          </div>
          <span id="countdown-display" class="hidden font-mono text-mono-md text-light-on-secondary-container tabular-nums">30:00</span>
        </div>

        <button id="btn-cancel" type="button" disabled class="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-light-outline-variant bg-light-surface-container-high px-5 py-3 text-light-on-surface cursor-not-allowed transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline">
          <span class="material-symbols-outlined text-title-md" aria-hidden="true">close</span>
          <span class="font-body text-label-lg">Cancel Schedule</span>
        </button>
      </footer>

    </main>
  </div>

  <script>
    (function () {
      const minutesInput = document.getElementById('minutes-input');
      const btnMinus = document.getElementById('btn-minus');
      const btnPlus = document.getElementById('btn-plus');
      const etaLabel = document.getElementById('eta-label');
      const presetChips = document.querySelectorAll('.preset-chip');
      const actionCards = document.querySelectorAll('.action-card');
      const btnCancel = document.getElementById('btn-cancel');
      const statusBanner = document.getElementById('status-banner');
      const statusIcon = document.getElementById('status-icon');
      const statusText = document.getElementById('status-text');
      const countdownDisplay = document.getElementById('countdown-display');
      const headerDot = document.getElementById('header-dot');
      const headerBadgeText = document.getElementById('header-badge-text');

      let targetDeadline = null;
      let activeInterval = null;
      let currentAction = null;

      function clampMinutes(val) {
        const num = parseInt(val, 10);
        if (isNaN(num) || num < 1) return 1;
        if (num > 1440) return 1440;
        return num;
      }

      function syncPresets(mins) {
        presetChips.forEach((chip) => {
          const preset = parseInt(chip.getAttribute('data-preset'), 10);
          const isMatch = preset === mins;
          chip.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
          if (isMatch) {
            chip.classList.remove('bg-light-surface-container-low', 'text-light-on-surface');
            chip.classList.add('bg-brand-coral', 'text-ink');
          } else {
            chip.classList.remove('bg-brand-coral', 'text-ink');
            chip.classList.add('bg-light-surface-container-low', 'text-light-on-surface');
          }
        });
        etaLabel.textContent = mins === 1 ? 'In 1 minute' : 'In ' + mins + ' minutes';
      }

      function formatTime(totalSec) {
        const hrs = Math.floor(totalSec / 3600);
        const mins = Math.floor((totalSec % 3600) / 60);
        const secs = totalSec % 60;
        if (hrs > 0) {
          return String(hrs).padStart(2, '0') + ':' + String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
        }
        return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
      }

      function setIdleState(notifyRust = false) {
        if (activeInterval) {
          clearInterval(activeInterval);
          activeInterval = null;
        }
        targetDeadline = null;
        currentAction = null;

        statusBanner.className = 'rounded-lg border-2 border-light-outline-variant bg-light-surface-container px-gutter-md py-3.5 flex items-center justify-between gap-gutter-md';
        statusIcon.textContent = 'schedule';
        statusIcon.className = 'material-symbols-outlined text-title-md text-light-on-surface-variant';
        statusText.textContent = 'No active schedule';
        statusText.className = 'font-body text-body-md text-light-on-surface-variant';
        countdownDisplay.classList.add('hidden');

        btnCancel.disabled = true;
        btnCancel.className = 'inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-light-outline-variant bg-light-surface-container-high px-5 py-3 text-light-on-surface cursor-not-allowed transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline';

        headerDot.className = 'h-2.5 w-2.5 rounded-full bg-light-outline-variant';
        headerBadgeText.textContent = 'Ready';

        if (notifyRust && window.ipc && window.ipc.postMessage) {
          window.ipc.postMessage(JSON.stringify({ type: 'cancel' }));
        }
      }

      function startSchedule(actionName) {
        const mins = clampMinutes(minutesInput.value);
        minutesInput.value = mins;
        syncPresets(mins);

        currentAction = actionName;
        targetDeadline = Date.now() + mins * 60 * 1000;

        statusBanner.className = 'rounded-lg border-2 border-light-outline bg-light-secondary-container px-gutter-md py-3.5 flex items-center justify-between gap-gutter-md';
        statusIcon.textContent = 'check_circle';
        statusIcon.className = 'material-symbols-outlined text-title-md text-light-on-secondary-container';
        statusText.textContent = actionName + ' scheduled';
        statusText.className = 'font-body text-body-md text-light-on-secondary-container font-bold';
        
        const remainingSec = Math.max(0, Math.ceil((targetDeadline - Date.now()) / 1000));
        countdownDisplay.textContent = formatTime(remainingSec);
        countdownDisplay.classList.remove('hidden');

        btnCancel.disabled = false;
        btnCancel.className = 'tactile-btn inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-light-outline bg-light-error-container px-5 py-3 text-light-on-error-container cursor-pointer transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-outline';

        headerDot.className = 'h-2.5 w-2.5 rounded-full bg-light-secondary';
        headerBadgeText.textContent = 'Active';

        if (window.ipc && window.ipc.postMessage) {
          window.ipc.postMessage(JSON.stringify({ type: 'schedule', action: actionName, seconds: remainingSec }));
        }

        if (activeInterval) clearInterval(activeInterval);
        activeInterval = setInterval(() => {
          const now = Date.now();
          const leftSec = Math.max(0, Math.ceil((targetDeadline - now) / 1000));
          if (leftSec > 0) {
            countdownDisplay.textContent = formatTime(leftSec);
          } else {
            clearInterval(activeInterval);
            activeInterval = null;
            const actionToExecute = currentAction;
            setIdleState(false);
            if (window.ipc && window.ipc.postMessage) {
              window.ipc.postMessage(JSON.stringify({ type: 'execute', action: actionToExecute }));
            }
          }
        }, 200);
      }

      btnMinus.addEventListener('click', () => {
        const next = clampMinutes(parseInt(minutesInput.value || '30', 10) - 5);
        minutesInput.value = next;
        syncPresets(next);
      });

      btnPlus.addEventListener('click', () => {
        const next = clampMinutes(parseInt(minutesInput.value || '30', 10) + 5);
        minutesInput.value = next;
        syncPresets(next);
      });

      minutesInput.addEventListener('input', () => {
        const val = parseInt(minutesInput.value, 10);
        if (!isNaN(val) && val >= 1 && val <= 1440) {
          syncPresets(val);
        }
      });

      presetChips.forEach((chip) => {
        chip.addEventListener('click', () => {
          const mins = parseInt(chip.getAttribute('data-preset'), 10);
          minutesInput.value = mins;
          syncPresets(mins);
        });
      });

      actionCards.forEach((card) => {
        const trigger = () => {
          const actionName = card.getAttribute('data-action');
          startSchedule(actionName);
        };
        card.addEventListener('click', trigger);
        card.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            trigger();
          }
        });
      });

      btnCancel.addEventListener('click', () => setIdleState(true));

      const repoLogo = document.getElementById('repo-logo');
      if (repoLogo) {
        const openRepo = () => {
          if (window.ipc && window.ipc.postMessage) {
            window.ipc.postMessage(JSON.stringify({ type: 'open_repo' }));
          }
        };
        repoLogo.addEventListener('click', openRepo);
        repoLogo.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openRepo();
          }
        });
      }
    })();
  </script>
</body>
</html>
`;

  fs.writeFileSync('assets/index.html', html);
  console.log('Successfully generated assets/index.html! Size:', Buffer.byteLength(html), 'bytes');
}

build().catch(err => {
  console.error(err);
  process.exit(1);
});
