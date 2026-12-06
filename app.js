const body = document.body;
const welcome = document.querySelector('#welcome');
const cottage = document.querySelector('#cottage');
const surprise = document.querySelector('#surprise');
const modal = document.querySelector('#modal-content');
const music = document.querySelector('#music');
const state = { time: 'day', weather: 'clear', stars: 0, musicOn: false };

function applyWeather() {
  body.classList.toggle('day', state.time === 'day');
  body.classList.toggle('night', state.time === 'night');
  body.classList.toggle('snow', state.weather === 'snow');
  body.classList.toggle('clear', state.weather === 'clear');
}
document.querySelectorAll('[data-choice]').forEach(button => button.addEventListener('click', () => {
  const group = button.dataset.choice;
  state[group] = button.dataset.value;
  document.querySelectorAll(`[data-choice="${group}"]`).forEach(item => {
    const selected = item === button;
    item.classList.toggle('selected', selected);
    item.setAttribute('aria-pressed', String(selected));
  });
  applyWeather();
}));
document.querySelector('#enter-cottage').addEventListener('click', () => {
  welcome.classList.remove('active');
  cottage.classList.add('active');
  cottage.setAttribute('aria-hidden', 'false');
  welcome.setAttribute('aria-hidden', 'true');
});
document.querySelector('#back-outside').addEventListener('click', () => {
  cottage.classList.remove('active');
  welcome.classList.add('active');
  cottage.setAttribute('aria-hidden', 'true');
  welcome.setAttribute('aria-hidden', 'false');
});
document.querySelector('#motion-toggle').addEventListener('click', event => {
  const paused = body.classList.toggle('motion-off');
  event.currentTarget.setAttribute('aria-pressed', String(paused));
  event.currentTarget.querySelector('span').textContent = paused ? 'Resume sparkle' : 'Pause sparkle';
  event.currentTarget.title = paused ? 'Turn animations on' : 'Turn animations off';
});
document.querySelector('.close-dialog').addEventListener('click', () => surprise.close());
surprise.addEventListener('click', event => { if (event.target === surprise) surprise.close(); });
document.addEventListener('keydown', event => { if (event.key === 'Escape' && surprise.open) stopMusic(); });
function show(content) { modal.innerHTML = content; surprise.showModal(); }
function stopMusic() { music.pause(); state.musicOn = false; }

document.querySelectorAll('[data-gift]').forEach(box => box.addEventListener('click', () => {
  const gift = box.dataset.gift;
  if (gift === 'music') {
    show(`<div class="surprise-icon">✦</div><h3 id="surprise-title">A little music box</h3><div class="music-box"><span class="music-dancer">♙</span></div><p>A tiny melody is twirling just for you.</p><button class="modal-action" id="music-toggle">Play the gentle melody</button>`);
    document.querySelector('#music-toggle').addEventListener('click', event => {
      if (state.musicOn) { stopMusic(); event.currentTarget.textContent = 'Play the gentle melody'; }
      else {
        // A soft, original chime melody generated locally with Web Audio; no external audio or tracking.
        state.musicOn = true; event.currentTarget.textContent = 'Pause the melody';
        playChime();
      }
    });
  }
  if (gift === 'globe') show(`<div class="snowglobe" aria-hidden="true"></div><div class="globe-base"></div><h3 id="surprise-title">A little winter world</h3><p>Make a wish and watch the snow dance around the tiny tree.</p><button class="modal-action" id="shake-globe">Shake the snow globe</button>`);
  if (gift === 'card') show(`<div class="card-art"><div class="card-stars">✦ ✧ ✦</div><h3 id="surprise-title">Merry Christmas, Yuanyuan!</h3><p>May your day be full of cozy magic and lovely surprises.</p><p>With love.</p><div class="card-stars">❋　♡　❋</div></div>`);
  if (gift === 'game') startGame();
}));

function playChime() {
  const AudioContext = window.AudioContext || window.webkitAudioContext;
  if (!AudioContext) return;
  const ctx = new AudioContext();
  const notes = [659, 784, 988, 784, 880, 784, 659, 587];
  let index = 0;
  const play = () => {
    if (!state.musicOn || !surprise.open) { ctx.close(); return; }
    const osc = ctx.createOscillator(); const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = notes[index++ % notes.length];
    gain.gain.setValueAtTime(.0001, ctx.currentTime); gain.gain.exponentialRampToValueAtTime(.09, ctx.currentTime + .03); gain.gain.exponentialRampToValueAtTime(.0001, ctx.currentTime + .55);
    osc.connect(gain); gain.connect(ctx.destination); osc.start(); osc.stop(ctx.currentTime + .58);
    window.setTimeout(play, 650);
  };
  play();
}
surprise.addEventListener('close', stopMusic);
document.addEventListener('click', event => {
  if (event.target.id === 'shake-globe') {
    const globe = document.querySelector('.snowglobe');
    globe.animate([{transform:'rotate(0)'},{transform:'rotate(-12deg)'},{transform:'rotate(12deg)'},{transform:'rotate(0)'}],{duration:550});
  }
});

let gameTimer;
function startGame() {
  state.stars = 0;
  show(`<div class="surprise-icon">★</div><h3 id="surprise-title">Light up the Christmas tree</h3><p>Tap the falling stars to collect them. Find five to make the tree glow!</p><div class="tree-progress" id="tree-progress">♧ ♧ ♧</div><div class="game-wrap"><div class="game-score">Stars: <span id="score">0</span> / 5</div><div class="game-board" id="game-board" aria-label="Tap falling stars"></div></div><button class="modal-action" id="start-game">Start collecting!</button>`);
  document.querySelector('#start-game').addEventListener('click', launchStars);
}
function launchStars() {
  clearInterval(gameTimer);
  const board = document.querySelector('#game-board');
  const button = document.querySelector('#start-game');
  button.textContent = 'Stars are falling!';
  gameTimer = setInterval(() => {
    if (!surprise.open || state.stars >= 5) { clearInterval(gameTimer); return; }
    const star = document.createElement('button');
    star.className = 'game-star'; star.textContent = '✦'; star.style.left = `${5 + Math.random() * 85}%`; star.style.top = '-28px'; star.setAttribute('aria-label','Collect star');
    star.addEventListener('click', () => {
      star.remove(); state.stars++; document.querySelector('#score').textContent = state.stars;
      if (state.stars >= 5) {
        clearInterval(gameTimer); document.querySelector('#tree-progress').classList.add('lit');
        document.querySelector('#tree-progress').textContent = '✦ 🎄 ✦';
        button.textContent = 'You did it! The tree is glowing!';
        button.disabled = true;
      }
    });
    board.append(star); window.setTimeout(() => star.remove(), 4800);
  }, 750);
}
applyWeather();
