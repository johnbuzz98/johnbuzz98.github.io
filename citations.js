(() => {
  const records = {
    "lee2027dssd": {
      "type": "inproceedings",
      "year": 2027,
      "booktitle": "International Conference on Learning Representations",
      "url": "https://arxiv.org/abs/2611.06652"
    },
    "son2026zsas": {
      "type": "article",
      "year": 2026,
      "journal": "IEEE Transactions on Automation Science and Engineering",
      "volume": 23,
      "pages": "20270--20285",
      "doi": "10.1109/TASE.2026.3752260"
    },
    "lee2026memory": {
      "type": "article",
      "year": 2026,
      "journal": "Applied Soft Computing",
      "volume": 186,
      "pages": "114215",
      "doi": "10.1016/j.asoc.2025.114215"
    },
    "kim2025robustmixgen": {
      "type": "article",
      "year": 2025,
      "journal": "Neurocomputing",
      "volume": 619,
      "pages": "129167",
      "doi": "10.1016/j.neucom.2024.129167"
    },
    "jeong2024nice": {
      "type": "inproceedings",
      "year": 2024,
      "prefix": "Technical Report of NICE Challenge at CVPR 2024: ",
      "booktitle": "IEEE/CVF Conference on Computer Vision and Pattern Recognition Workshops (CVPRW)",
      "pages": "7366--7372",
      "doi": "10.1109/CVPRW63382.2024.00732"
    },
    "kim2026wsp4vla": {
      "type": "misc",
      "year": 2026,
      "archivePrefix": "arXiv",
      "primaryClass": "cs.RO",
      "eprint": "2612.41035",
      "url": "https://arxiv.org/abs/2612.41035"
    },
    "lee2026decisionad": {
      "type": "misc",
      "year": 2026,
      "archivePrefix": "arXiv",
      "eprint": "2611.41111",
      "url": "https://arxiv.org/abs/2611.41111"
    },
    "lee2026noba": {
      "type": "unpublished",
      "year": 2026,
      "note": "Preprint"
    },
    "nam2026realsynth": {
      "type": "unpublished",
      "year": 2026,
      "note": "Under review at Information Sciences"
    }
  };

  const dialog = document.querySelector('#citation');
  const box = dialog.querySelector('textarea');
  const download = dialog.querySelector('a');
  const status = dialog.querySelector('[role=status]');

  for (const paper of document.querySelectorAll('[data-cite]')) {
    const key = paper.dataset.cite;
    const {type, prefix = '', ...details} = records[key];
    const title = prefix + paper.querySelector('.title-text').textContent;
    const author = paper.querySelector('.authors').textContent.replace(/[*†]/g, '').replace(/,\s*/g, ' and ');
    const fields = {title: '{' + title + '}', author, ...details};
    const bib = '@' + type + '{' + key + ',\n' + Object.entries(fields)
      .map(([name, value]) => '  ' + name + ' = {' + value + '}').join(',\n') + '\n}';

    let links = paper.querySelector('.links');
    if (!links) {
      links = document.createElement('div');
      links.className = 'links';
      paper.querySelector('.tldr').after(links);
    }
    const cite = document.createElement('button');
    cite.type = 'button';
    cite.className = 'cite';
    cite.textContent = 'Cite';
    cite.setAttribute('aria-label', 'Cite ' + title);
    cite.setAttribute('aria-haspopup', 'dialog');
    cite.addEventListener('click', () => {
      box.value = bib;
      box.scrollTop = 0;
      status.textContent = '';
      download.href = 'data:application/x-bibtex;charset=utf-8,' + encodeURIComponent(bib + '\n');
      download.download = key + '.bib';
      dialog.showModal();
    });
    links.append(cite);
  }

  dialog.querySelector('.citation-actions button').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(box.value);
      status.textContent = 'Copied to clipboard.';
    } catch {
      box.focus();
      box.select();
      status.textContent = 'Text selected. Use your device’s Copy command.';
    }
  });
})();
