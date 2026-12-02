(function(){
var root=document.documentElement,$=function(s){return document.querySelector(s)};
var nav=$('#nav'),mb=$('.menu');
mb.addEventListener('click',function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)});
nav.addEventListener('click',function(e){if(e.target.tagName==='A'){nav.classList.remove('open');mb.setAttribute('aria-expanded','false')}});
var size=100;
document.querySelectorAll('[data-a]').forEach(function(b){b.addEventListener('click',function(){
var a=b.dataset.a;
if(a==='plus')size=Math.min(140,size+10);
if(a==='minus')size=Math.max(80,size-10);
if(a==='contrast'){var on=root.dataset.contrast!=='1';root.dataset.contrast=on?'1':'';document.querySelectorAll('[data-a=contrast]').forEach(function(x){x.setAttribute('aria-pressed',on)})}
root.style.fontSize=size+'%';
})});
var io=('IntersectionObserver' in window)?new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){count(e.target);io.unobserve(e.target)}})}):null;
function count(el){var n=+el.dataset.n,t=0,s=Math.max(1,Math.ceil(n/60));var i=setInterval(function(){t+=s;if(t>=n){t=n;clearInterval(i)}el.textContent=t.toLocaleString('pt-BR')},20)}
document.querySelectorAll('[data-n]').forEach(function(el){io?io.observe(el):(el.textContent=(+el.dataset.n).toLocaleString('pt-BR'))});
var f=$('#f');
var tel=$('#tel');
tel.addEventListener('input',function(){var d=tel.value.replace(/\D/g,'').slice(0,11);var r=d;
if(d.length>2)r='('+d.slice(0,2)+') '+d.slice(2,d.length>10?7:6)+(d.length>6?'-'+d.slice(d.length>10?7:6):'');tel.value=r});
function setErr(id,msg){var i=$('#'+id),e=$('#e-'+id);e.textContent=msg;if(i)i.setAttribute('aria-invalid',msg?'true':'false');return !msg}
f.addEventListener('submit',function(ev){
ev.preventDefault();
var ok=[];
ok.push(setErr('nome',$('#nome').value.trim().split(/\s+/).length<2?'Informe nome e sobrenome.':''));
var nv=$('#nasc').value,msg='';
if(!nv)msg='Informe a data de nascimento.';else if(new Date(nv)>new Date()||new Date(nv).getFullYear()<1920)msg='Data inválida.';
ok.push(setErr('nasc',msg));
ok.push(setErr('tel',$('#tel').value.replace(/\D/g,'').length<10?'Informe um telefone com DDD.':''));
var m=$('#mail').value.trim();
ok.push(setErr('mail',m&&!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)?'E-mail inválido.':''));
ok.push(setErr('perfil',$('#perfil').value?'':'Selecione seu perfil.'));
ok.push(setErr('proj',$('#proj').value?'':'Selecione um projeto.'));
var l=$('#lgpd');ok.push(setErr('lgpd',l.checked?'':'É necessário autorizar para continuar.'));
var minor=false;
if(nv){var a=(Date.now()-new Date(nv))/31557600000;minor=a<18}
if(minor&&!$('#resp').value.trim()){ok.push(false);alert('Para menores de 18 anos, informe o nome do responsável.');$('#resp').focus();return}
if(ok.indexOf(false)>-1){var first=f.querySelector('[aria-invalid="true"]');if(first)first.focus();return}
var proto='AC-'+Date.now().toString(36).toUpperCase();
try{var arr=JSON.parse(localStorage.getItem('acervo-cadastros')||'[]');arr.push({proto:proto,nome:$('#nome').value,proj:$('#proj').value});localStorage.setItem('acervo-cadastros',JSON.stringify(arr))}catch(e){}
var box=$('#ok');
box.innerHTML='<h3>Pré-cadastro recebido!</h3><p>Obrigado, <strong></strong>. Nossa equipe entrará em contato em breve. Seu protocolo: <strong>'+proto+'</strong>.</p>';
box.querySelector('p strong').textContent=$('#nome').value.trim().split(' ')[0];
box.hidden=false;f.hidden=true;box.focus();
});
})();
