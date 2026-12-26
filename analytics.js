// Delegate clicks so filtered publications and dynamically created Cite buttons work too.
document.addEventListener('click', event => {
  const link = event.target.closest('a, button.cite');
  if (!link || !window.umami?.track) return;

  const paper = link.closest('article[data-cite]');
  if (paper && link.closest('.links')) {
    const action = link.textContent.replace('↗', '').trim();
    window.umami.track(action, {paper: paper.dataset.cite});
  } else if (link.matches('.cv a')) {
    window.umami.track('CV', {language: link.lang});
  } else if (link.matches('.social a')) {
    window.umami.track(link.textContent.trim());
  } else if (link.matches('.performances a, .recording, #player a')) {
    const row = link.closest('li');
    const piece = row ? [row.querySelector('.composer'), row.querySelector('.work')]
      .map(span => span.textContent.trim()).join(' · ')
      : link.querySelector('strong')?.textContent || link.closest('.concert')?.querySelector('summary strong')?.textContent
        || document.querySelector('#piece').textContent;
    const source = link.matches('.recording') ? 'program' : link.closest('#player') ? 'player' : 'featured';
    window.umami.track('Video', {piece, source, video: new URL(link.href).searchParams.get('v')});
  }
});
