const channels = [
  { id: 268, name: 'Канал 268', funnel: 'Неразобранное', profileId: '4234234324', status: 'auth' },
  { id: 267, name: 'Канал 267', funnel: 'Неразобранное', profileId: '8765432109', status: 'active' },
  { id: 266, name: 'Канал 266', funnel: 'В работе', profileId: '1122334455', status: 'auth' },
  { id: 265, name: 'Канал 265', funnel: 'Завершено', profileId: '5566778899', status: 'active' },
  { id: 264, name: 'Канал 264', funnel: 'Неразобранное', profileId: '9988776655', status: 'auth' },
  { id: 263, name: 'Канал 263', funnel: 'В работе', profileId: '1357924680', status: 'active' },
  { id: 262, name: 'Канал 262', funnel: 'Неразобранное', profileId: '2468013579', status: 'auth' }
];

const $ = (sel) => document.querySelector(sel);
const $list = $('#channelsList');
const $modal = $('#modal');
const $search = $('#search');

const statusMap = {
  auth: { text: 'Авторизуйтесь', class: 'status--warning' },
  active: { text: 'Активен', class: 'status--success' }
};

const truncate = (str, len = 5) => `Профиль ${str.slice(0, len)}...`;

const createRow = (ch) => {
  const s = statusMap[ch.status];
  return `
    <tr data-id="${ch.id}">
      <td><div class="channel-name">${ch.name}</div></td>
      <td>
        <div class="funnel">
          <span class="funnel__label">Воронка</span>
          <span class="funnel__stage">${ch.funnel}</span>
        </div>
      </td>
      <td>
        <div class="account">
          <span class="account__id">ID: ${ch.profileId}</span>
          <span class="account__profile">${truncate(ch.profileId)}</span>
        </div>
      </td>
      <td><span class="status ${s.class}">${s.text}</span></td>
      <td class="action-cell">
        <button class="action-btn" data-action="toggle" data-id="${ch.id}">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
            <circle cx="12" cy="5" r="2"></circle>
            <circle cx="12" cy="12" r="2"></circle>
            <circle cx="12" cy="19" r="2"></circle>
          </svg>
        </button>
        <div class="dropdown" data-dropdown="${ch.id}">
          <button class="dropdown__item" data-action="settings">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <circle cx="12" cy="12" r="3"></circle>
              <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.604.852.997 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path>
            </svg>
            <span>Настройки</span>
          </button>
          <button class="dropdown__item dropdown__item--danger" data-action="delete" data-id="${ch.id}">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
              <path d="M3 6h18M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M10 11v6M14 11v6"></path>
            </svg>
            <span>Удалить сессию</span>
          </button>
        </div>
      </td>
    </tr>
  `;
};

const render = (data = channels) => {
  if (!data.length) {
    $list.innerHTML = '<tr><td colspan="5" class="empty">Каналы не найдены</td></tr>';
    return;
  }
  $list.innerHTML = data.map(createRow).join('');
};

const filter = (query) => {
  const q = query.toLowerCase().trim();
  if (!q) return channels;
  return channels.filter(ch => 
    ch.name.toLowerCase().includes(q) ||
    ch.profileId.includes(q) ||
    ch.funnel.toLowerCase().includes(q)
  );
};

const closeDropdowns = () => {
  document.querySelectorAll('.dropdown.active').forEach(d => d.classList.remove('active'));
};

const toggleDropdown = (id) => {
  const dropdown = $(`[data-dropdown="${id}"]`);
  const isActive = dropdown.classList.contains('active');
  closeDropdowns();
  if (!isActive) dropdown.classList.add('active');
};

const deleteChannel = (id) => {
  const idx = channels.findIndex(ch => ch.id === +id);
  if (idx !== -1) {
    channels.splice(idx, 1);
    closeDropdowns();
    render(filter($search.value));
  }
};

const openModal = () => {
  const id = Math.floor(Math.random() * 900) + 100;
  $('#channelId').textContent = id;
  $('#qrImage').src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=tg://login?token=${id}_${Date.now()}`;
  $modal.classList.add('active');
  document.body.style.overflow = 'hidden';
};

const closeModal = () => {
  $modal.classList.remove('active');
  document.body.style.overflow = '';
};

$list.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action]');
  if (!btn) return;
  
  const action = btn.dataset.action;
  const id = btn.dataset.id || btn.closest('tr').dataset.id;

  if (action === 'toggle') {
    e.stopPropagation();
    toggleDropdown(id);
  } else if (action === 'delete') {
    deleteChannel(id);
  } else if (action === 'settings') {
    closeDropdowns();
  }
});

$search.addEventListener('input', (e) => {
  render(filter(e.target.value));
});

$('#addChannel').addEventListener('click', openModal);
$('#closeModal').addEventListener('click', closeModal);

$modal.addEventListener('click', (e) => {
  if (e.target === $modal) closeModal();
});

document.addEventListener('click', (e) => {
  if (!e.target.closest('.action-cell')) closeDropdowns();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    closeModal();
    closeDropdowns();
  }
});

render();
