let allTemplates = [];
let currentCategory = 'all';
let currentTemplate = null;

const CATEGORY_EMOJI = {
  ppt: '📊',
  homepage: '🖥️',
  'card-news': '📰',
  default: '📁',
};

function emoji(cat) {
  return CATEGORY_EMOJI[cat] || CATEGORY_EMOJI.default;
}

async function init() {
  try {
    const res = await fetch('/api/templates');
    allTemplates = await res.json();
  } catch {
    document.getElementById('grid').innerHTML =
      '<p class="empty">서버에 연결할 수 없습니다. run.bat을 실행했는지 확인해주세요.</p>';
    return;
  }
  buildTabs();
  render();
}

function buildTabs() {
  const categories = ['all', ...new Set(allTemplates.map(t => t.category))];
  const nav = document.getElementById('tabs');
  nav.innerHTML = categories.map(cat => {
    const label = cat === 'all' ? '전체' : `${emoji(cat)} ${cat}`;
    return `<button class="tab${cat === 'all' ? ' active' : ''}" data-category="${cat}">${label}</button>`;
  }).join('');

  nav.addEventListener('click', e => {
    const btn = e.target.closest('.tab');
    if (!btn) return;
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    btn.classList.add('active');
    currentCategory = btn.dataset.category;
    render();
  });
}

function render() {
  const query = document.getElementById('search').value.trim().toLowerCase();
  const filtered = allTemplates.filter(t => {
    const matchCat = currentCategory === 'all' || t.category === currentCategory;
    const matchQ = !query || t.title.toLowerCase().includes(query) || t.category.toLowerCase().includes(query);
    return matchCat && matchQ;
  });

  const grid = document.getElementById('grid');
  if (!filtered.length) {
    grid.innerHTML = '<p class="empty">템플릿이 없습니다.</p>';
    return;
  }

  grid.innerHTML = filtered.map(t => `
    <div class="card" data-id="${t.id}">
      ${t.thumbnail
        ? `<img class="card-thumb" src="${t.thumbnail}" alt="${t.title}" loading="lazy" />`
        : `<div class="card-no-thumb">${emoji(t.category)}</div>`}
      <div class="card-info">
        <div class="card-tag">${t.category}</div>
        <div class="card-title">${t.title}</div>
      </div>
    </div>
  `).join('');

  grid.querySelectorAll('.card').forEach(card => {
    card.addEventListener('click', () => {
      const t = allTemplates.find(x => x.id === card.dataset.id);
      if (t) openModal(t);
    });
  });
}

function openModal(t) {
  currentTemplate = t;

  const img = document.getElementById('modal-img');
  const noImg = document.getElementById('modal-no-img');
  if (t.thumbnail) {
    img.src = t.thumbnail;
    img.classList.remove('hidden');
    noImg.classList.add('hidden');
  } else {
    noImg.textContent = emoji(t.category);
    noImg.classList.remove('hidden');
    img.classList.add('hidden');
  }

  document.getElementById('modal-category').textContent = t.category;
  document.getElementById('modal-title').textContent = t.title;

  const promptSection = document.getElementById('prompt-section');
  if (t.prompt) {
    document.getElementById('modal-prompt').textContent = t.prompt;
    promptSection.classList.remove('hidden');
  } else {
    promptSection.classList.add('hidden');
  }

  const mdSection = document.getElementById('md-section');
  if (t.mdFile) {
    mdSection.classList.remove('hidden');
  } else {
    mdSection.classList.add('hidden');
  }

  document.getElementById('modal').classList.remove('hidden');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  document.getElementById('modal').classList.add('hidden');
  document.body.style.overflow = '';
  currentTemplate = null;
}

function copyPrompt() {
  if (!currentTemplate?.prompt) return;
  navigator.clipboard.writeText(currentTemplate.prompt).then(() => showToast());
}

function downloadMd() {
  if (!currentTemplate?.mdFile) return;
  const a = document.createElement('a');
  a.href = currentTemplate.mdFile;
  a.download = currentTemplate.mdFile.split('/').pop();
  a.click();
}

function showToast() {
  const toast = document.getElementById('toast');
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// 이벤트 연결
document.getElementById('search').addEventListener('input', render);
document.getElementById('overlay').addEventListener('click', closeModal);
document.getElementById('close-btn').addEventListener('click', closeModal);
document.getElementById('copy-btn').addEventListener('click', copyPrompt);
document.getElementById('download-btn').addEventListener('click', downloadMd);
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

init();
