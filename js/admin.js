import { auth, db, onAuthStateChanged, doc, getDoc, getDocs, updateDoc, deleteDoc, collection, query, orderBy, limit, increment, serverTimestamp } from './firebase-config.js';

const panel = document.getElementById('admin-panel');
const gate = document.getElementById('admin-gate');
const proofs = new Map(); // id da denúncia -> imagem da prova (data URL)

function esc(s = '') {
  return String(s).replace(/[&<>"']/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[m]));
}
function date(v) { return v?.toDate ? v.toDate().toLocaleString('pt-BR') : 'Aguardando sincronização'; }
async function isAdmin(uid) {
  const s = await getDoc(doc(db, 'admins', uid));
  return s.exists() && s.data().enabled === true;
}

function complaintCard(id, a) {
  // A imagem é guardada como "data:image/..." (base64). Navegadores bloqueiam link direto para isso,
  // então o link abaixo converte a imagem em um endereço temporário e abre em outra aba (ver ouvinte abaixo).
  let img = '';
  if (typeof a.provaImagem === 'string' && a.provaImagem.startsWith('data:image/')) {
    proofs.set(id, a.provaImagem);
    img = `<a class="proof-link" href="#" data-proof="${esc(id)}">Abrir imagem da prova</a>`;
  }
  const link = (typeof a.provaLink === 'string' && /^https:\/\//i.test(a.provaLink))
    ? `<a class="proof-link" href="${esc(a.provaLink)}" target="_blank" rel="noopener noreferrer">Abrir link da prova</a>`
    : '';
  return `<article class="admin-card">
    <div class="admin-card-top"><b>${esc(a.tipo)}</b><span>${esc(a.status || 'pendente')}</span></div>
    <p>${esc(a.relato)}</p>
    <small>${esc(a.nomeExibicao)} • ${date(a.dataEnvio)}</small>
    <div class="admin-actions">
      <button data-report="${esc(id)}" data-rstatus="em-analise">Em análise</button>
      <button data-report="${esc(id)}" data-rstatus="concluida">Concluir</button>
      <button data-del="denuncias" data-id="${esc(id)}">Excluir</button>
    </div>
    ${img}${link}
  </article>`;
}

function feedbackCard(id, a) {
  return `<article class="admin-card">
    <div class="admin-card-top"><b>${esc(a.categoria)} • nota ${esc(a.nota)}/5</b></div>
    <p>${esc(a.mensagem)}</p>
    <small>${esc(a.nomeExibicao)} • ${date(a.dataEnvio)}</small>
    <div class="admin-actions">
      <button data-del="feedbacks" data-id="${esc(id)}">Excluir</button>
    </div>
  </article>`;
}

function userCard(id, a) {
  return `<article class="admin-card">
    <div class="admin-card-top"><b>${esc(a.displayName || 'Usuário')}</b><span>${esc(a.status || 'active')}</span></div>
    <small>${esc(a.email || '')} • advertências: ${esc(a.warnings || 0)}</small>
    <div class="admin-actions">
      <button data-user="${esc(id)}" data-status="active">Liberar</button>
      <button data-user="${esc(id)}" data-warn="1">Advertir</button>
      <button data-user="${esc(id)}" data-status="suspended">Suspender</button>
      <button data-user="${esc(id)}" data-status="blocked">Bloquear</button>
    </div>
  </article>`;
}

async function load() {
  const [d, f, u] = await Promise.all([
    getDocs(query(collection(db, 'denuncias'), orderBy('dataEnvio', 'desc'), limit(40))),
    getDocs(query(collection(db, 'feedbacks'), orderBy('dataEnvio', 'desc'), limit(40))),
    getDocs(query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(60)))
  ]);
  document.getElementById('complaints-list').innerHTML = d.docs.map(x => complaintCard(x.id, x.data())).join('') || '<p>Nenhuma denúncia.</p>';
  document.getElementById('feedback-list').innerHTML = f.docs.map(x => feedbackCard(x.id, x.data())).join('') || '<p>Nenhuma avaliação.</p>';
  document.getElementById('users-list').innerHTML = u.docs.map(x => userCard(x.id, x.data())).join('') || '<p>Nenhum usuário.</p>';
}

// Botões de ação (denúncias e contas)
document.addEventListener('click', async e => {
  const b = e.target.closest('button');
  if (!b || (!b.dataset.user && !b.dataset.report && !b.dataset.del)) return;
  if (b.dataset.del) {
    if (!['denuncias', 'feedbacks'].includes(b.dataset.del)) return;
    if (!confirm('Excluir este item definitivamente? Não dá para desfazer.')) return;
  }
  b.disabled = true;
  try {
    if (b.dataset.del) {
      await deleteDoc(doc(db, b.dataset.del, b.dataset.id));
      proofs.delete(b.dataset.id);
    } else if (b.dataset.user) {
      const ref = doc(db, 'users', b.dataset.user);
      if (b.dataset.warn) await updateDoc(ref, { warnings: increment(1), updatedAt: serverTimestamp() });
      else await updateDoc(ref, { status: b.dataset.status, updatedAt: serverTimestamp() });
    } else {
      await updateDoc(doc(db, 'denuncias', b.dataset.report), { status: b.dataset.rstatus, updatedAt: serverTimestamp() });
    }
    await load();
  } catch (err) {
    console.error(err);
    // Mostra o motivo real na tela (ex.: permission-denied = as regras do Firestore bloquearam)
    alert('Não foi possível salvar a alteração.\nMotivo: ' + (err.code || err.message));
    b.disabled = false;
  }
});

// Abre a imagem da prova em outra aba
document.addEventListener('click', async e => {
  const a = e.target.closest('[data-proof]');
  if (!a) return;
  e.preventDefault();
  const dataUrl = proofs.get(a.dataset.proof);
  if (!dataUrl) return;
  // Abre a aba já no clique (evita bloqueio de pop-up) e depois aponta para a imagem
  const w = window.open('', '_blank');
  if (!w) { alert('O navegador bloqueou a nova aba. Permita pop-ups para este site.'); return; }
  try {
    const blob = await (await fetch(dataUrl)).blob();
    w.location.href = URL.createObjectURL(blob);
  } catch (err) {
    console.error(err);
    w.close();
    alert('Não foi possível abrir a imagem.');
  }
});

onAuthStateChanged(auth, async u => {
  if (!u) { gate.innerHTML = 'Faça login com a conta administradora.'; return; }
  try {
    if (!(await isAdmin(u.uid))) { gate.innerHTML = 'Sua conta não possui permissão de administrador.'; return; }
    gate.style.display = 'none';
    panel.style.display = 'block';
    await load();
  } catch (e) {
    console.error(e);
    gate.innerHTML = 'Não foi possível carregar o painel. Confira as regras do Firestore.';
  }
});
