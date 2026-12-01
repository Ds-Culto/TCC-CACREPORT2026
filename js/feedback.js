import { auth, db, onAuthStateChanged, collection, addDoc, serverTimestamp, doc, getDoc } from './firebase-config.js';
let user=null; onAuthStateChanged(auth,u=>{user=u; document.getElementById('feedback-login-required').style.display=u?'none':'block'; document.querySelector('.feedback-form').classList.toggle('form-disabled',!u);});
function msg(t,type='success'){document.querySelector('.firebase-message')?.remove();const e=document.createElement('div');e.className=`firebase-message firebase-message-${type}`;e.textContent=(type==='success'?'✅ ':'❌ ')+t;document.querySelector('#Feedback').prepend(e);setTimeout(()=>e.remove(),5500)}
document.addEventListener('DOMContentLoaded',()=>document.querySelector('.feedback-form')?.addEventListener('submit',async ev=>{
 ev.preventDefault(); if(!user)return msg('Faça login para enviar sua avaliação.','error'); const categoria=document.getElementById('categoria').value,nota=Number(document.getElementById('nota').value),mensagem=document.getElementById('mensagem').value.trim(),protegido=document.getElementById('feedback-protegido').checked;
 if(!categoria||!nota||mensagem.length<10)return msg('Preencha a categoria, a nota e escreva pelo menos 10 caracteres.','error');
 const profile=await getDoc(doc(db,'users',user.uid)); if(profile.exists()&&profile.data().status!=='active')return msg('Sua conta não está autorizada a enviar conteúdos.','error');
 try{await addDoc(collection(db,'feedbacks'),{userId:user.uid,nomeExibicao:protegido?'Identidade protegida':(user.displayName||'Usuário'),categoria,nota,mensagem,status:'novo',dataEnvio:serverTimestamp()});ev.target.reset();msg('Obrigado! Sua contribuição foi enviada.');}catch(e){console.error(e);msg('Erro ao enviar. Tente novamente.','error')}
}));
