const status = document.querySelector('#status');
let username = null;
let role = null;
let selected = null;

function element(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

// Link only the two relocated course-brief sections to their current domain.
// Keep the reviewed source URL, snapshot hash, and approval history unchanged.
function currentSourceUrl(url) {
  const oldBase = 'https://kaw393939.github.io/is373-studio/projects/group.html#';
  const newBase = 'https://keithwilliams.org/is373-studio/projects/group.html#';
  const sections = ['choose-a-bounded-problem', 'research-the-system-and-process'];
  const section = sections.find(value => url === oldBase + value);
  return section ? newBase + section : url;
}

async function api(path, body) {
  const response = await fetch('/team/api/' + path, body === undefined ? {} : {
    method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) {
    const error = new Error(typeof data.detail === 'string' ? data.detail : 'Check the form and try again.');
    error.httpStatus = response.status;
    throw error;
  }
  return data;
}

async function action(task) {
  status.textContent = 'Working…';
  try {
    await task();
    status.textContent = 'Up to date.';
  } catch (error) {
    status.textContent = error.message;
  }
}

function showTab(desk) {
  document.querySelector('#desk').hidden = !desk;
  document.querySelector('#library').hidden = desk;
  document.querySelector('#desk-tab').setAttribute('aria-pressed', String(desk));
  document.querySelector('#library-tab').setAttribute('aria-pressed', String(!desk));
}

function cards(target, guides) {
  target.replaceChildren();
  if (!guides.length) target.append(element('p', 'No guides here yet. A generated draft becomes public only after an editor checks and approves it.', 'help'));
  guides.forEach(guide => {
    const card = element('article', null, 'card');
    card.append(element('p', guide.state.replace('_', ' ') + ' · version ' + guide.version, 'eyebrow'));
    const button = element('button', guide.title, 'guide-link');
    button.type = 'button';
    button.addEventListener('click', () => action(() => openGuide(guide.id)));
    card.append(button, element('p', guide.summary), element('p', 'Prepared by ' + guide.created_by, 'help'));
    target.append(card);
  });
}

async function refresh() {
  const session = await api('session');
  username = session.username;
  role = session.role;
  document.querySelector('#login-panel').hidden = Boolean(username);
  document.querySelector('#editor-panel').hidden = !username;
  document.querySelector('#signed-in').textContent = username ? 'Signed in as ' + username + ' · ' + (role === 'admin' ? 'Site owner' : role === 'reviewer' ? 'Reviewer' : 'Draft author') : '';
  document.querySelector('#account-link').textContent = username ? 'My account' : 'Sign in / Create account';
  document.querySelector('#access-help').textContent = role === 'writer' ? 'You can create and edit your own drafts. To review a classmate’s guide, ask Jiyeon to grant reviewer access to your username, then refresh this page.' : 'Open the original source passages before recording a review decision.';
  document.querySelector('#account-management').hidden = role !== 'admin';
  if (role === 'admin') await refreshAccounts();
  cards(document.querySelector('#published-list'), await api('guides'));
  if (username) cards(document.querySelector('#queue-list'), await api('queue'));
}

async function refreshAccounts() {
  const accounts = await api('accounts');
  const target = document.querySelector('#account-list');
  target.replaceChildren();
  if (!accounts.length) target.append(element('p', 'No registered accounts yet. Ask your classmate to click Create account and choose their own login.', 'help'));
  accounts.forEach(account => {
    const card = element('article', null, 'card');
    card.append(element('h3', account.username), element('p', account.role === 'reviewer' ? 'Reviewer access enabled' : 'Draft author — reviewer access not granted'));
    const nextRole = account.role === 'reviewer' ? 'writer' : 'reviewer';
    const button = element('button', nextRole === 'reviewer' ? 'Grant reviewer access' : 'Remove reviewer access');
    button.type = 'button';
    button.setAttribute('aria-label', button.textContent + ' for ' + account.username);
    button.addEventListener('click', () => action(async () => {
      button.disabled = true;
      try {
        await api('accounts/' + encodeURIComponent(account.username) + '/role', {role: nextRole});
        await refresh();
      } finally { button.disabled = false; }
    }));
    card.append(button);
    target.append(card);
  });
}

function authMode(register) {
  document.querySelector('#register').hidden = !register;
  document.querySelector('#login').hidden = register;
  document.querySelector('#create-account-option').setAttribute('aria-pressed', String(register));
  document.querySelector('#sign-in-option').setAttribute('aria-pressed', String(!register));
}

async function openLinkedGuide() {
  const id = new URLSearchParams(location.search).get('guide');
  if (!id) return;
  try {
    await openGuide(id);
  } catch (error) {
    if (error.httpStatus !== 404) throw error;
    showTab(true);
    throw new Error(username ? 'This guide is private or unavailable. If it belongs to your classmate, ask the site owner for reviewer access, then refresh.' : 'This guide is not public yet. Sign in or create an account. The site owner must grant reviewer access before you can review a classmate’s draft.');
  }
}

async function openGuide(id) {
  selected = await api('guides/' + id);
  const guide = selected;
  document.querySelector('#guide-panel').hidden = false;
  document.querySelector('#guide-state').textContent = guide.state.replace('_', ' ') + ' · version ' + guide.version;
  document.querySelector('#guide-title').textContent = guide.title;
  document.querySelector('#guide-summary').textContent = guide.summary;
  document.querySelector('#guide-share').href = '/team/?guide=' + encodeURIComponent(guide.id);
  document.querySelector('#claims').replaceChildren();
  guide.claims.forEach(claim => {
    const item = element('article', null, 'claim');
    item.append(element('p', claim.text));
    const source = guide.sources.find(source => source.id === claim.source_id);
    const link = element('a', 'Check source · ' + source.title);
    link.href = currentSourceUrl(source.url);
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    item.append(link);
    document.querySelector('#claims').append(item);
  });
  document.querySelector('#source-records').replaceChildren();
  guide.sources.forEach(source => {
    const item = element('details', null, 'source');
    item.append(element('summary', source.title));
    item.append(element('p', source.text), element('p', 'Accessed ' + source.accessed + ' · ' + source.permission, 'help'));
    const original = element('a', 'Open current original source');
    original.href = currentSourceUrl(source.url);
    original.target = '_blank';
    original.rel = 'noopener noreferrer';
    item.append(original);
    if (currentSourceUrl(source.url) !== source.url) item.append(element('p', 'Recorded URL at review: ' + source.url, 'help'));
    item.append(element('p', 'Snapshot ' + source.hash.slice(0, 16), 'help'));
    document.querySelector('#source-records').append(item);
  });
  document.querySelector('#review-record').textContent = guide.reviewer ? 'Decision by ' + guide.reviewer + ': ' + guide.review_note : 'Awaiting an editor’s decision. This output is unpublished.';
  document.querySelector('#review-controls').hidden = !username || (guide.created_by !== username && !['reviewer', 'admin'].includes(role));
  document.querySelector('#review').hidden = guide.state === 'published' || !['reviewer', 'admin'].includes(role);
  document.querySelector('#source-checked').checked = false;
  document.querySelector('#review-note').value = '';
  document.querySelector('#edit-title').value = guide.title;
  document.querySelector('#edit-summary').value = guide.summary;
  const edits = document.querySelector('#edit-claims');
  edits.replaceChildren();
  guide.claims.forEach((claim, index) => {
    const label = element('label', 'Claim ' + (index + 1));
    const field = element('textarea');
    field.required = true;
    field.maxLength = 1000;
    field.value = claim.text;
    field.className = 'claim-text';
    label.append(field);
    const select = element('select');
    select.className = 'claim-source';
    select.setAttribute('aria-label', 'Source for claim ' + (index + 1));
    guide.sources.forEach(source => {
      const option = element('option', source.title);
      option.value = source.id;
      select.append(option);
    });
    select.value = claim.source_id;
    edits.append(label, select);
  });
  document.querySelector('#history').replaceChildren();
  guide.events.forEach(event => document.querySelector('#history').append(element('li', event.action + ' · ' + event.actor + ' · version ' + event.version + ' · ' + new Date(event.created_at).toISOString().replace('T', ' ').replace('Z', ' UTC') + ' — ' + event.note)));
  document.querySelector('#guide-panel').scrollIntoView({behavior: 'smooth', block: 'start'});
}

document.querySelector('#account-link').addEventListener('click', () => {
  showTab(true);
  document.querySelector('#guide-panel').hidden = true;
  action(refresh);
});
document.querySelector('#sign-in-option').addEventListener('click', () => authMode(false));
document.querySelector('#create-account-option').addEventListener('click', () => authMode(true));
document.querySelector('#register').addEventListener('submit', event => {
  event.preventDefault();
  const password = document.querySelector('#new-password');
  const confirmation = document.querySelector('#confirm-password');
  if (password.value !== confirmation.value) {
    status.textContent = 'The passwords must match.';
    confirmation.focus();
    return;
  }
  action(async () => {
    const button = event.target.querySelector('button[type="submit"]');
    button.disabled = true;
    try {
      await api('register', {username: document.querySelector('#new-username').value, password: password.value, password_confirmation: confirmation.value});
      event.target.reset();
      authMode(false);
      await refresh();
      await openLinkedGuide();
    } finally { button.disabled = false; }
  });
});

document.querySelector('#library-tab').addEventListener('click', () => {
  showTab(false);
  document.querySelector('#guide-panel').hidden = true;
  action(refresh);
});
document.querySelector('#desk-tab').addEventListener('click', () => {
  showTab(true);
  document.querySelector('#guide-panel').hidden = true;
  action(refresh);
});
document.querySelector('#login').addEventListener('submit', event => {
  event.preventDefault();
  action(async () => {
    await api('login', {username: document.querySelector('#username').value, password: document.querySelector('#password').value});
    document.querySelector('#password').value = '';
    await refresh();
    await openLinkedGuide();
  });
});
document.querySelector('#logout').addEventListener('click', () => action(async () => {
  await api('logout', {});
  document.querySelector('#guide-panel').hidden = true;
  await refresh();
}));
document.querySelector('#generate').addEventListener('submit', event => {
  event.preventDefault();
  const button = event.target.querySelector('button');
  if (button.disabled) return;
  button.disabled = true;
  action(async () => {
    try {
      const guide = await api('drafts', {prompt: document.querySelector('#prompt').value});
      await refresh();
      await openGuide(guide.id);
    } finally { button.disabled = false; }
  });
});
document.querySelector('#review').addEventListener('submit', event => {
  event.preventDefault();
  action(async () => {
    const id = selected.id;
    await api('guides/' + id + '/review', {version: selected.version, decision: event.submitter.value, note: document.querySelector('#review-note').value, current_sources_checked: document.querySelector('#source-checked').checked});
    await refresh();
    await openGuide(id);
  });
});
document.querySelector('#revision').addEventListener('submit', event => {
  event.preventDefault();
  action(async () => {
    const fields = Array.from(document.querySelectorAll('.claim-text'));
    const sourceFields = Array.from(document.querySelectorAll('.claim-source'));
    const id = selected.id;
    await api('guides/' + id + '/revision', {version: selected.version, title: document.querySelector('#edit-title').value, summary: document.querySelector('#edit-summary').value, claims: fields.map((field, i) => ({text: field.value, source_id: sourceFields[i].value}))});
    await refresh();
    await openGuide(id);
  });
});
action(async () => {
  await refresh();
  await openLinkedGuide();
});
