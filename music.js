const player = document.querySelector('#player');
for (const link of document.querySelectorAll('.performances a')) {
  // Local files lack the HTTP referrer YouTube requires for embedded playback.
  if (location.protocol === 'file:') continue;
  link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    const params = new URL(link.href).searchParams;
    const frame = document.createElement('iframe');
    frame.title = link.querySelector('strong').textContent;
    const start = parseInt(params.get('t'), 10);
    frame.src = 'https://www.youtube-nocookie.com/embed/' + params.get('v') +
      (start > 0 ? '?start=' + start : '');
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    player.querySelector('#piece').textContent = frame.title;
    player.querySelector('a').href = link.href;
    player.querySelector('form').after(frame);
    player.showModal();
  });
}
player.addEventListener('close', () => player.querySelector('iframe')?.remove());

const filters = document.querySelector('#filters');
const buttons = filters.querySelectorAll('button');
const recordings = filters.querySelector('input');
const composer = filters.querySelector('#composer');
const concerts = document.querySelectorAll('.concert');
const names = new Set();
for (const concert of concerts) {
  for (const credit of concert.querySelectorAll('.composer')) names.add(credit.textContent.trim());
  if (!concert.querySelector('.recording')) continue;
  const badge = document.createElement('span');
  badge.className = 'video-badge';
  badge.title = 'Recording available';
  badge.setAttribute('role', 'img');
  badge.setAttribute('aria-label', badge.title);
  concert.querySelector('small').append(badge);
}
for (const name of [...names].sort((a, b) => a.localeCompare(b, 'en'))) {
  composer.add(new Option(name, name));
}

function filterConcerts() {
  const group = filters.querySelector('[aria-pressed=true]').value;
  let count = 0;
  for (const concert of concerts) {
    const fullRecording = concert.querySelector(':scope > .recording');
    const matches = [...concert.querySelectorAll('.composer')].some(credit =>
      (!composer.value || credit.textContent.trim() === composer.value) &&
      (!recordings.checked || fullRecording || credit.closest('li').querySelector('.recording')));
    concert.hidden = (group !== 'all' && concert.dataset.group !== group) || !matches;
    if (!concert.hidden) count++;
  }
  filters.querySelector('[role=status]').textContent = count ?
    count + (count === 1 ? ' program' : ' programs') : 'No matching programs.';
}
for (const button of buttons) {
  button.addEventListener('click', () => {
    for (const option of buttons) option.setAttribute('aria-pressed', option === button);
    filterConcerts();
  });
}
filters.addEventListener('change', filterConcerts);
filters.hidden = false;
filterConcerts();
