import { auth, db, onAuthStateChanged, collection, addDoc, serverTimestamp, doc, getDoc, updateDoc } from './firebase-config.js';

const MAX_SOURCE_SIZE = 5 * 1024 * 1024;
const MAX_DATA_URL_SIZE = 700000;
let currentUser = null;

function showMessage(text, type='success') {
  document.querySelector('.firebase-message')?.remove();
  const el=document.createElement('div'); el.className=`firebase-message firebase-message-${type}`;
  el.innerHTML=`<span>${type==='success'?'✅':'❌'}</span><span>${text}</span>`;
  document.querySelector('#Complaint')?.prepend(el); setTimeout(()=>el.remove(),6500);
}
function setUserState(user) {
  currentUser=user; const notice=document.getElementById('login-notice'); const gate=document.getElementById('login-required'); const form=document.querySelector('.complaint-form');
  if(user){ notice.style.display='block'; gate.style.display='none'; form.classList.remove('form-disabled'); }
  else { notice.style.display='none'; gate.style.display='block'; form.classList.add('form-disabled'); }
}
onAuthStateChanged(auth,setUserState);

function readImageCompressed(file) {
  return new Promise((resolve,reject)=>{
    if(!file.type.startsWith('image/')) return reject(new Error('Envie uma imagem JPG, PNG ou WEBP. Para vídeo ou PDF, use o campo de link externo.'));
    if(file.size>MAX_SOURCE_SIZE) return reject(new Error('A imagem deve ter no máximo 5 MB.'));
    const reader=new FileReader(); reader.onerror=()=>reject(new Error('Não foi possível ler o arquivo.'));
    reader.onload=()=>{ const img=new Image(); img.onerror=()=>reject(new Error('Imagem inválida.')); img.onload=()=>{
      let w=img.width,h=img.height; const max=1200; if(w>max||h>max){ const ratio=Math.min(max/w,max/h); w=Math.round(w*ratio);h=Math.round(h*ratio); }
      const canvas=document.createElement('canvas'); canvas.width=w;canvas.height=h; canvas.getContext('2d').drawImage(img,0,0,w,h);
      let quality=.76, data=canvas.toDataURL('image/jpeg',quality); while(data.length>MAX_DATA_URL_SIZE && quality>.35){quality-=.08;data=canvas.toDataURL('image/jpeg',quality);}
      if(data.length>MAX_DATA_URL_SIZE) return reject(new Error('A imagem ainda ficou muito grande. Envie uma imagem menor ou use um link externo.'));
      resolve(data);
    }; img.src=reader.result;}; reader.readAsDataURL(file);
  });
}

async function getActiveProfile(user){
  const snap=await getDoc(doc(db,'users',user.uid)); if(!snap.exists()) throw new Error('Perfil não encontrado. Saia e entre novamente.');
  const data=snap.data(); if(data.status==='blocked') throw new Error('Sua conta foi bloqueada pela moderação.'); if(data.status==='suspended') throw new Error('Sua conta está suspensa temporariamente.'); return data;
}

document.addEventListener('DOMContentLoaded',()=>{
  const form=document.querySelector('.complaint-form');
  form?.addEventListener('submit',async e=>{
    e.preventDefault(); if(!currentUser) return showMessage('Faça login para enviar uma denúncia.','error');
    const tipo=document.getElementById('tipo').value, relato=document.getElementById('relato').value.trim(), protegido=document.getElementById('identidade-protegida').checked;
    const file=document.getElementById('prova-imagem').files[0], link=document.getElementById('prova-link').value.trim();
    if(!tipo) return showMessage('Selecione o tipo de denúncia.','error'); if(relato.length<20) return showMessage('Descreva o ocorrido com pelo menos 20 caracteres.','error');
    if(!file && !link) return showMessage('É obrigatório anexar uma imagem ou informar um link com a prova.','error');
    if(link && !/^https:\/\//i.test(link)) return showMessage('O link da prova deve começar com https://','error');
    const btn=form.querySelector('.btn-submit'); const old=btn.textContent; btn.disabled=true; btn.textContent='Enviando...';
    try{
      await getActiveProfile(currentUser);
      let evidenceDataUrl=null; if(file) evidenceDataUrl=await readImageCompressed(file);
      await addDoc(collection(db,'denuncias'),{
        userId:currentUser.uid, nomeExibicao:protegido?'Identidade protegida':(currentUser.displayName||'Usuário'), emailContato:currentUser.email||'', identidadeProtegida:protegido,
        tipo, relato, provaTipo:evidenceDataUrl?'imagem-firestore':'link-externo', provaImagem:evidenceDataUrl||null, provaLink:link||null,
        status:'pendente', dataEnvio:serverTimestamp()
      });
      await updateDoc(doc(db,'users',currentUser.uid),{lastSubmissionAt:serverTimestamp(),updatedAt:serverTimestamp()});
      form.reset(); showMessage('Denúncia enviada para análise. A prova foi registrada com segurança.');
    }catch(err){console.error(err);showMessage(err.message||'Não foi possível enviar a denúncia.','error');}
    finally{btn.disabled=false;btn.textContent=old;}
  });
});
