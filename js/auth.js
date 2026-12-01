import {
  auth, db, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, onAuthStateChanged, updateProfile, sendPasswordResetEmail,
  doc, setDoc, getDoc, serverTimestamp
} from './firebase-config.js';

const errorMessages = {
  'auth/email-already-in-use': 'Este e-mail já está cadastrado.',
  'auth/weak-password': 'A senha deve ter no mínimo 6 caracteres.',
  'auth/invalid-email': 'E-mail inválido.',
  'auth/user-not-found': 'Usuário não encontrado.',
  'auth/wrong-password': 'Senha incorreta.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/too-many-requests': 'Muitas tentativas. Tente novamente mais tarde.',
  'auth/network-request-failed': 'Erro de conexão. Verifique sua internet.'
};

function getErrorMessage(code) { return errorMessages[code] || 'Ocorreu um erro. Tente novamente.'; }
function loginPath() { return window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html'; }

function showMessage(text, type = 'success') {
  const existing = document.querySelector('.firebase-message');
  if (existing) existing.remove();
  const msg = document.createElement('div');
  msg.className = `firebase-message firebase-message-${type}`;
  msg.innerHTML = `<span class="firebase-message-icon">${type === 'success' ? '✅' : '❌'}</span><span>${text}</span>`;
  const activeForm = document.querySelector('.form-box[style*="block"]') || document.querySelector('.form-box.login') || document.querySelector('.wrapper');
  (activeForm || document.body).prepend(msg);
  setTimeout(() => msg.remove(), 5500);
}

async function ensureUserProfile(user) {
  const ref = doc(db, 'users', user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      displayName: user.displayName || 'Usuário', email: user.email || '',
      status: 'active', warnings: 0, createdAt: serverTimestamp(), updatedAt: serverTimestamp()
    });
    return { status: 'active', warnings: 0 };
  }
  return snap.data();
}

async function registerUser(name, email, password) {
  try {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    await ensureUserProfile(credential.user);
    showMessage(`Bem-vindo(a), ${name}! Conta criada com sucesso.`);
    setTimeout(() => { window.location.href = 'pages/home.html'; }, 1200);
  } catch (error) { showMessage(getErrorMessage(error.code), 'error'); }
}

async function loginUser(email, password) {
  try {
    const credential = await signInWithEmailAndPassword(auth, email, password);
    const profile = await ensureUserProfile(credential.user);
    if (profile.status === 'blocked' || profile.status === 'suspended') {
      await signOut(auth);
      showMessage(profile.status === 'blocked' ? 'Esta conta foi bloqueada pela moderação.' : 'Esta conta está temporariamente suspensa.', 'error');
      return;
    }
    showMessage(`Olá, ${credential.user.displayName || 'Usuário'}! Login realizado.`);
    setTimeout(() => { window.location.href = 'pages/home.html'; }, 1000);
  } catch (error) { showMessage(getErrorMessage(error.code), 'error'); }
}

async function resetPassword(email) {
  try { await sendPasswordResetEmail(auth, email); showMessage('E-mail de recuperação enviado.'); }
  catch (error) { showMessage(getErrorMessage(error.code), 'error'); }
}
async function logoutUser() { await signOut(auth); window.location.href = loginPath(); }

function updateHeader(user) {
  const loginBtn = document.querySelector('.btnlogin-popup');
  if (!loginBtn) return;
  if (user) {
    loginBtn.textContent = user.displayName || 'Usuário';
    loginBtn.href = '#'; loginBtn.classList.add('logged-in');
    let logoutBtn = document.querySelector('.btn-logout');
    if (!logoutBtn) {
      logoutBtn = document.createElement('a'); logoutBtn.href = '#'; logoutBtn.className = 'btn-logout'; logoutBtn.textContent = 'Sair';
      logoutBtn.addEventListener('click', e => { e.preventDefault(); logoutUser(); });
      loginBtn.parentNode.insertBefore(logoutBtn, loginBtn.nextSibling);
    }
  } else {
    loginBtn.textContent = 'Entrar'; loginBtn.href = loginPath(); loginBtn.classList.remove('logged-in');
    document.querySelector('.btn-logout')?.remove();
  }
}

onAuthStateChanged(auth, async user => {
  if (!user) { updateHeader(null); return; }
  try {
    const profile = await ensureUserProfile(user);
    if (profile.status === 'blocked' || profile.status === 'suspended') { await signOut(auth); updateHeader(null); return; }
    updateHeader(user);
  } catch (e) { console.error('Falha ao validar perfil:', e); updateHeader(user); }
});

document.addEventListener('DOMContentLoaded', () => {
  document.querySelector('.form-box.login form')?.addEventListener('submit', e => {
    e.preventDefault(); const email = document.getElementById('login-email')?.value.trim(); const password = document.getElementById('login-password')?.value;
    if (!email || !password) return showMessage('Preencha todos os campos.', 'error'); loginUser(email, password);
  });
  document.querySelector('.lembrar-senha a')?.addEventListener('click', e => {
    e.preventDefault(); const email = document.getElementById('login-email')?.value.trim();
    if (!email) return showMessage('Digite seu e-mail acima para recuperar a senha.', 'error'); resetPassword(email);
  });
  document.querySelector('.form-box.register form')?.addEventListener('submit', e => {
    e.preventDefault(); const name = document.getElementById('register-name')?.value.trim(); const email = document.getElementById('register-email')?.value.trim(); const password = document.getElementById('register-password')?.value;
    if (!name || !email || !password) return showMessage('Preencha todos os campos.', 'error'); registerUser(name, email, password);
  });
});

export { logoutUser, updateHeader, ensureUserProfile };
