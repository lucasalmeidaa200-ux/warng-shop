{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const store={get(k,d){try{const v=localStorage.getItem('wg_'+k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem('wg_'+k,JSON.stringify(v))}catch(e){}}};

/* ---------- Catálogo e preços (tabela da loja) ---------- */
const SIZES=['PP','P','M','G','GG'];
const PRODUCTS=[
 {id:'camiseta',n:'Camisetas, blusas, regatas, oversize etc.',t:'Camiseta/blusa',s:'tee',pr:{GG:70,G:60,M:60,P:50,PP:40}},
 {id:'calca',n:'Calças',t:'Calça',s:'pants',pr:{GG:120,G:100,M:100,P:100,PP:80}},
 {id:'regata',n:'Regatas',t:'Regata',s:'tank',pr:{GG:60,G:55,M:45,P:45,PP:30}},
 {id:'casaco',n:'Casacos',t:'Casaco',s:'coat',pr:{GG:150,G:150,M:130,P:120,PP:90}},
 {id:'bermuda',n:'Bermudas',t:'Bermuda',s:'shorts',pr:{GG:100,G:100,M:80,P:70,PP:50}},
 {id:'meia',n:'Meias',t:'Meia',s:'socks',pr:{GG:15,G:15,M:15,P:15,PP:15}}];
const SECS={
 masculino:{t:'Masculino',c:'var(--blue)',on:'#fff',lead:'Básicos de todo dia, do PP ao GG. Escolha a peça e depois o tamanho e a quantidade.'},
 feminino:{t:'Feminino',c:'var(--wine)',on:'#fff',lead:'Peças leves e confortáveis para trabalhar, treinar ou sair. Do PP ao GG.'},
 infantil:{t:'Infantil',c:'var(--kid)',on:'#fff',lead:'Roupas resistentes para quem não para quieto. Mesmos tamanhos, mesmos preços.'}};
const SHAPE={
 tee:'M38 22 52 17Q60 27 68 17L82 22 105 41 93 56 84 49V104H36V49L27 56 15 41Z',
 tank:'M44 14H52Q60 36 68 14H76Q76 34 87 44V104H33V44Q44 34 44 14Z',
 pants:'M35 12H85L91 106H68L60 46 52 106H29Z',
 shorts:'M30 30H90L98 82 66 87 60 58 54 87 22 82Z',
 coat:'M40 15 54 12 60 28 66 12 80 15 101 30 106 100H91L88 58 87 108H33L32 58 29 100H14L19 30Z',
 socks:'M46 12H68V68Q68 77 77 81L93 87Q102 92 98 102 94 109 83 106L55 98Q44 94 45 82Z'};
const garment=(s,extra='')=>`<svg viewBox="0 0 120 120" aria-hidden="true" ${extra}><defs><linearGradient id="sh-${s}" x1="0" x2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs><ellipse cx="60" cy="112" rx="38" ry="5" fill="#000" opacity=".12"/><path d="${SHAPE[s]}" fill="currentColor" stroke="#000" stroke-opacity=".18" stroke-width="1.2" stroke-linejoin="round"/><path d="${SHAPE[s]}" fill="url(#sh-${s})"/>${s==='coat'?'<path d="M60 28V108" stroke="#000" stroke-opacity=".3" stroke-width="2"/>':''}${s==='tee'||s==='tank'?'<path d="M52 17Q60 27 68 17" fill="none" stroke="#000" stroke-opacity=".25" stroke-width="2"/>':''}</svg>`;
const groupArt=(w,h,list,col)=>`<svg viewBox="0 0 ${w} ${h}" aria-hidden="true">${list.map(([s,x,y,sz,c])=>`<g transform="translate(${x} ${y}) scale(${sz/120})" style="color:${c||col}">${garment(s).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</g>`).join('')}</svg>`;

/* ---------- Estado ---------- */
let cart=store.get('cart',[]),user=store.get('user',null),users=store.get('users',{}),guest=store.get('guest','');
let ck=store.get('ck',{frete:'PAC',met:'pix',parc:2,end:{},card:{}}),lastOrder=store.get('last',null),buyNow=store.get('buy',null);
const saveCart=()=>{store.set('cart',cart);renderCart()};
const setBuy=v=>{buyNow=v;store.set('buy',v)};
const items=()=>buyNow?[buyNow]:cart;
const subOf=l=>l.reduce((a,i)=>a+price(i)*i.q,0);
const sub=()=>subOf(items());
const price=i=>PRODUCTS.find(p=>p.id===i.id).pr[i.size];
const prod=id=>PRODUCTS.find(p=>p.id===id);

/* ---------- Feriados e fim de ano ---------- */
function easter(y){const a=y%19,b=Math.floor(y/100),c=y%100,d=Math.floor(b/4),e=b%4,f=Math.floor((b+8)/25),g=Math.floor((b-f+1)/3),h=(19*a+b-d-g+15)%30,i=Math.floor(c/4),k=c%4,l=(32+2*e+2*i-h-k)%7,m=Math.floor((a+11*h+22*l)/451),mo=Math.floor((h+l-7*m+114)/31),da=(h+l-7*m+114)%31+1;return new Date(y,mo-1,da)}
function closedReason(dt){
 const y=dt.getFullYear(),md=`${String(dt.getMonth()+1).padStart(2,'0')}-${String(dt.getDate()).padStart(2,'0')}`;
 if(md>='12-24'||md==='01-01')return 'recesso de fim de ano';
 const fixed={'04-21':'Tiradentes','05-01':'Dia do Trabalho','09-07':'Independência','10-12':'Nossa Senhora Aparecida','11-02':'Finados','11-15':'Proclamação da República','11-20':'Consciência Negra','12-25':'Natal'};
 if(fixed[md])return 'feriado de '+fixed[md];
 const e=easter(y),off=n=>{const d=new Date(e);d.setDate(d.getDate()+n);return d.toDateString()};
 const mov={[off(-48)]:'Carnaval',[off(-47)]:'Carnaval',[off(-2)]:'Sexta-feira Santa',[off(60)]:'Corpus Christi'};
 return mov[dt.toDateString()]?'feriado de '+mov[dt.toDateString()]:'';
}
function nextOpen(){const d=new Date();do{d.setDate(d.getDate()+1)}while(closedReason(d));return d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'2-digit'})}
const closed=closedReason(new Date());
if(closed){$('#closedBar').hidden=false;$('#closedBar').textContent=`Hoje a loja está fechada (${closed}). Monte seu carrinho: os pedidos voltam a ser finalizados ${nextOpen()}.`}

/* ---------- Utilidades de formulário ---------- */
const digits=s=>String(s||'').replace(/\D/g,'');
const maskCPF=v=>digits(v).slice(0,11).replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d)/,'$1.$2').replace(/(\d{3})(\d{1,2})$/,'$1-$2');
const maskCEP=v=>digits(v).slice(0,8).replace(/(\d{5})(\d)/,'$1-$2');
const maskCard=v=>digits(v).slice(0,16).replace(/(\d{4})(?=\d)/g,'$1 ');
const maskVal=v=>digits(v).slice(0,4).replace(/(\d{2})(\d)/,'$1/$2');
function cpfOk(v){const c=digits(v);if(c.length!==11||/^(\d)\1+$/.test(c))return false;for(const t of[9,10]){let s=0;for(let i=0;i<t;i++)s+=c[i]*(t+1-i);if((s*10%11)%10!=c[t])return false}return true}
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const pwChecks=(p,p2)=>({len:p.length>=6&&p.length<=10,up:/[A-Z]/.test(p),num:/\d/.test(p),sp:/[^A-Za-z0-9]/.test(p),eq:!!p&&p===p2});
async function hash(s){try{const b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode('wg:'+s));return[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('')}catch(e){return 'h'+s.split('').reduce((a,c)=>(a*31+c.charCodeAt(0))|0,7)}}
function luhn(n){let s=0,d=false;for(let i=n.length-1;i>=0;i--){let x=+n[i];if(d){x*=2;if(x>9)x-=9}s+=x;d=!d}return n.length>=13&&s%10===0}
const brand=n=>/^4/.test(n)?'Visa':/^(5[1-5]|2[2-7])/.test(n)?'Mastercard':/^3[47]/.test(n)?'Amex':/^(4011|4312|4389|5041|5066|5067|6362|6363|6504|6505|6516)/.test(n)?'Elo':'Cartão';
function toast(t){const el=$('#toast');el.textContent=t;el.hidden=false;clearTimeout(toast.t);toast.t=setTimeout(()=>el.hidden=true,2800)}

/* ---------- Endereço com busca por CEP ---------- */
const CEP_LOCAL={'01310100':{rua:'Avenida Paulista',bairro:'Bela Vista',cidade:'São Paulo',uf:'SP'},'20040020':{rua:'Avenida Rio Branco',bairro:'Centro',cidade:'Rio de Janeiro',uf:'RJ'},'30130010':{rua:'Avenida Afonso Pena',bairro:'Centro',cidade:'Belo Horizonte',uf:'MG'},'70040010':{rua:'Eixo Monumental',bairro:'Zona Cívico-Administrativa',cidade:'Brasília',uf:'DF'},'80010000':{rua:'Rua XV de Novembro',bairro:'Centro',cidade:'Curitiba',uf:'PR'},'40020000':{rua:'Rua Chile',bairro:'Centro',cidade:'Salvador',uf:'BA'}};
async function cepLookup(cep){
 try{const r=await fetch(`https://viacep.com.br/ws/${cep}/json/`);const j=await r.json();if(j.erro)return{ok:false,msg:'CEP não encontrado.'};return{ok:true,d:{rua:j.logradouro,bairro:j.bairro,cidade:j.localidade,uf:j.uf}}}
 catch(e){return CEP_LOCAL[cep]?{ok:true,d:CEP_LOCAL[cep]}:{ok:false,msg:'Não foi possível buscar o CEP agora. Preencha o endereço manualmente.'}}
}
const UFS='AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
function addrHTML(p,d={}){return `<div class="row"><label>CEP<input id="${p}-cep" inputmode="numeric" placeholder="00000-000" maxlength="9" value="${esc(d.cep)}" required></label><label>Número<input id="${p}-num" value="${esc(d.num)}" required></label></div>
<p class="small mut" id="${p}-cepmsg" style="margin:-6px 0 0">Digite o CEP e preenchemos rua, bairro e cidade.</p>
<label>Rua<input id="${p}-rua" value="${esc(d.rua)}" required></label>
<div class="row"><label>Complemento<input id="${p}-comp" value="${esc(d.comp)}"></label><label>Bairro<input id="${p}-bairro" value="${esc(d.bairro)}" required></label></div>
<div class="row"><label>Cidade<input id="${p}-cidade" value="${esc(d.cidade)}" required></label><label>UF<select id="${p}-uf" required><option value="">--</option>${UFS.map(u=>`<option ${d.uf===u?'selected':''}>${u}</option>`).join('')}</select></label></div>`}
function bindAddr(p){const c=$('#'+p+'-cep'),m=$('#'+p+'-cepmsg');
 c.addEventListener('input',async()=>{c.value=maskCEP(c.value);const v=digits(c.value);if(v.length!==8)return;m.textContent='Buscando endereço…';const r=await cepLookup(v);
  if(r.ok){for(const k of['rua','bairro','cidade'])$('#'+p+'-'+k).value=r.d[k]||'';$('#'+p+'-uf').value=r.d.uf;m.textContent='Endereço encontrado. Confira e informe o número.';$('#'+p+'-num').focus()}else m.textContent=r.msg})}
function readAddr(p){const g=k=>$('#'+p+'-'+k).value.trim();return{cep:g('cep'),num:g('num'),rua:g('rua'),comp:g('comp'),bairro:g('bairro'),cidade:g('cidade'),uf:g('uf')}}
const addrOk=a=>digits(a.cep).length===8&&a.num&&a.rua&&a.bairro&&a.cidade&&a.uf;
const addrText=a=>`${a.rua}, ${a.num}${a.comp?' – '+a.comp:''}<br>${a.bairro} · ${a.cidade}/${a.uf}<br>CEP ${a.cep}`;

/* ---------- Tela 1: login ---------- */
$('#authArt').innerHTML=groupArt(460,300,[['coat',10,40,200,'#fff'],['tee',170,10,170,'var(--wine)'],['pants',300,60,170,'var(--kid)'],['socks',150,170,120,'#141414']]).replace(/^<svg[^>]*>|<\/svg>$/g,'');
function tab(t){$$('.tabs [data-tab]').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===t));$$('[data-panel]').forEach(f=>f.hidden=f.dataset.panel!==t);$('#ssoBox').hidden=t==='esq';$('.or').hidden=t==='esq'}
$$('[data-tab]').forEach(b=>b.addEventListener('click',()=>tab(b.dataset.tab)));
$('#c-addr').innerHTML=addrHTML('c');bindAddr('c');
$('#c-cpf').addEventListener('input',e=>e.target.value=maskCPF(e.target.value));
const pwUpd=()=>{const r=pwChecks($('#c-pw').value,$('#c-pw2').value);$$('#pwRules li').forEach(li=>li.classList.toggle('ok',r[li.dataset.r]))};
$('#c-pw').addEventListener('input',pwUpd);$('#c-pw2').addEventListener('input',pwUpd);
function login(u){user=u;ck.ct=null;store.set('ck',{...ck,card:{}});store.set('user',u);guest='';store.set('guest','');renderAcct();const back=sessionStorage_get();go(back||'masculino');toast('Olá, '+u.nome.split(' ')[0]+'!')}
function sessionStorage_get(){const v=store.get('back','');store.set('back','');return v}
$('#f-login').addEventListener('submit',async e=>{e.preventDefault();const em=$('#l-email').value.trim().toLowerCase(),u=users[em];
 if(!emailOk(em))return $('#l-err').textContent='Digite um e-mail válido.';
 if(!u||u.pw!==await hash($('#l-pw').value))return $('#l-err').textContent='E-mail ou senha incorretos.';
 $('#l-err').textContent='';const{pw,...pub}=u;login(pub)});
$('#f-cad').addEventListener('submit',async e=>{e.preventDefault();const err=$('#c-err');
 const nome=$('#c-nome').value.trim(),em=$('#c-email').value.trim().toLowerCase(),cpf=$('#c-cpf').value,end=readAddr('c'),p=$('#c-pw').value,r=pwChecks(p,$('#c-pw2').value);
 if(nome.split(/\s+/).length<2)return err.textContent='Informe nome e sobrenome.';
 if(!emailOk(em))return err.textContent='Digite um e-mail válido.';
 if(users[em])return err.textContent='Já existe uma conta com este e-mail. Use a aba Entrar.';
 if(!cpfOk(cpf))return err.textContent='CPF inválido. Confira os números.';
 if(!addrOk(end))return err.textContent='Complete o endereço: CEP, rua, número, bairro, cidade e UF.';
 if(!Object.values(r).every(Boolean))return err.textContent='A senha não atende a todas as regras.';
 err.textContent='';const u={nome,email:em,cpf,end};users[em]={...u,pw:await hash(p)};store.set('users',users);login(u)});
$('#f-esq').addEventListener('submit',e=>{e.preventDefault();const em=$('#e-email').value.trim();
 if(!emailOk(em)){$('#e-err').textContent='Digite um e-mail válido.';return}
 $('#e-err').textContent='';const ok=$('#e-ok');ok.hidden=false;ok.innerHTML=`Se existir uma conta para <b>${esc(em)}</b>, você receberá em instantes um link para criar uma nova senha. Ele vale por 30 minutos.`});
$$('[data-sso]').forEach(b=>b.addEventListener('click',()=>{const prov=b.dataset.sso;
 modal(`<h2>Continuar com ${prov}</h2><p class="mut" style="margin:0">Simulação: no site real esta janela é a do ${prov}. O endereço de entrega é pedido no pagamento.</p>
 <form id="ssoF" novalidate><label>Nome<input id="s-nome" autocomplete="name"></label><label>E-mail da conta ${prov}<input id="s-email" type="email" autocomplete="email"></label><p class="err" id="s-err"></p>
 <div class="row"><button type="button" class="btn ghost" data-close>Cancelar</button><button class="btn ac">Autorizar</button></div></form>`);
 $('#ssoF').addEventListener('submit',e=>{e.preventDefault();const n=$('#s-nome').value.trim(),em=$('#s-email').value.trim().toLowerCase();
  if(!n||!emailOk(em))return $('#s-err').textContent='Informe nome e um e-mail válido.';
  const u=users[em]?(({pw,...x})=>x)(users[em]):{nome:n,email:em,cpf:'',end:{},via:prov};if(!users[em]){users[em]={...u,pw:''};store.set('users',users)}closeModal();login(u)})}));
$('#skipLogin').addEventListener('click',()=>go('masculino'));

function renderAcct(){const a=$('#acct');
 a.innerHTML=user?`<span class="small">Olá, <b>${esc(user.nome.split(' ')[0])}</b></span> <button class="linkbtn" id="logout">Sair</button>`:`<a class="btn ghost" href="#entrar" style="display:inline-flex;align-items:center;text-decoration:none">Entrar</a>`;
 if(user)$('#logout').addEventListener('click',()=>{user=null;store.set('user',null);renderAcct();toast('Você saiu da conta.');go('entrar')})}

/* ---------- Telas 2–4: catálogos em fileiras + filtros ---------- */
const ART={masculino:[['coat',0,30,220],['tee',170,0,200],['pants',330,50,190]],feminino:[['tank',0,20,200],['shorts',150,90,180],['tee',300,10,200]],infantil:[['tee',10,30,180],['shorts',170,100,150],['socks',300,60,180]]};
const ORDER=['camiseta','regata','casaco','calca','bermuda','meia'];
const CAT={camisetas:'camiseta',regatas:'regata',casacos:'casaco',calcas:'calca',bermudas:'bermuda',meias:'meia'},SLUG=Object.fromEntries(Object.entries(CAT).map(([k,v])=>[v,k])),CUR={};
const ids=sec=>CUR[sec]?[CUR[sec]]:ORDER;
const COLORS={preto:['Preto','#1d1d1f'],branco:['Branco','#f4f4f2'],cinza:['Cinza','#8b9099'],marinho:['Azul-marinho','#22325f'],azul:['Azul-claro','#86b3dc'],vinho:['Vinho','#6e1a2e'],rosa:['Rosa','#e8a0b6'],lilas:['Lilás','#b49ad6'],verde:['Verde-oliva','#636f3c'],bege:['Bege','#d7c19c'],vermelho:['Vermelho','#c23a2c'],amarelo:['Amarelo','#e9c444'],marrom:['Marrom','#6b4a32']};
/* [nome do modelo, cor, disponível 1/0, material] — 4 modelos por tipo de peça */
const MODELS={
 masculino:{camiseta:[['Camiseta básica','preto',1,'100% algodão'],['Camiseta oversize','branco',1,'100% algodão'],['Camiseta gola V','marinho',0,'100% poliéster'],['Camiseta estampada','cinza',1,'100% poliéster']],
  regata:[['Regata dry fit','preto',1,'100% poliéster'],['Regata cavada','branco',1,'100% algodão'],['Regata básica','cinza',1,'100% algodão'],['Regata machão','verde',0,'100% algodão']],
  casaco:[['Moletom com capuz','cinza',1,'50% algodão, 50% poliéster'],['Jaqueta corta-vento','marinho',1,'100% poliéster'],['Jaqueta jeans','azul',0,'99% algodão, 1% elastano'],['Casaco de lã','marrom',1,'70% lã, 30% poliéster']],
  calca:[['Calça jeans reta','marinho',1,'99% algodão, 1% elastano'],['Calça jogger','preto',1,'100% algodão'],['Calça de sarja','bege',1,'98% algodão, 2% elastano'],['Calça cargo','verde',0,'100% algodão']],
  bermuda:[['Bermuda jeans','azul',1,'99% algodão, 1% elastano'],['Bermuda de moletom','cinza',0,'50% algodão, 50% poliéster'],['Bermuda de sarja','bege',1,'98% algodão, 2% elastano'],['Bermuda tactel','preto',1,'100% poliéster']],
  meia:[['Meia cano alto','branco',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia invisível','preto',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia esportiva','cinza',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia estampada','vermelho',0,'80% algodão, 18% poliamida, 2% elastano']]},
 feminino:{camiseta:[['Blusa básica','branco',1,'100% algodão'],['Camiseta oversize','preto',1,'100% algodão'],['Cropped','rosa',1,'100% poliéster'],['Bata soltinha','lilas',0,'100% poliéster']],
  regata:[['Regata nadador','preto',1,'100% algodão'],['Regata canelada','branco',1,'100% algodão'],['Regata de alcinha','rosa',0,'100% algodão'],['Regata fitness','vinho',1,'100% poliéster']],
  casaco:[['Cardigã','bege',1,'100% acrílico'],['Jaqueta jeans','azul',1,'99% algodão, 1% elastano'],['Moletom cropped','lilas',0,'50% algodão, 50% poliéster'],['Sobretudo','vinho',1,'60% lã, 40% poliéster']],
  calca:[['Calça wide leg','bege',1,'100% viscose'],['Calça jeans skinny','marinho',1,'99% algodão, 1% elastano'],['Legging','preto',1,'90% poliamida, 10% elastano'],['Calça pantalona','vinho',0,'100% viscose']],
  bermuda:[['Bermuda jeans','azul',1,'99% algodão, 1% elastano'],['Short de alfaiataria','bege',0,'100% viscose'],['Bermuda ciclista','preto',1,'90% poliamida, 10% elastano'],['Short de linho','branco',1,'100% linho']],
  meia:[['Meia soquete','branco',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia sapatilha','bege',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia cano médio','rosa',0,'80% algodão, 18% poliamida, 2% elastano'],['Meia-calça fio 40','preto',1,'90% poliamida, 10% elastano']]},
 infantil:{camiseta:[['Camiseta dinossauro','verde',1,'100% algodão'],['Camiseta listrada','azul',1,'100% algodão'],['Blusa manga longa','amarelo',0,'100% poliéster'],['Camiseta básica','vermelho',1,'100% poliéster']],
  regata:[['Regata praia','amarelo',1,'100% algodão'],['Regata básica','branco',1,'100% algodão'],['Regata esportiva','azul',1,'100% poliéster'],['Regata estampada','rosa',0,'100% algodão']],
  casaco:[['Moletom com capuz','vermelho',1,'50% algodão, 50% poliéster'],['Jaqueta puffer','marinho',0,'100% poliéster'],['Casaco de fleece','lilas',1,'100% poliéster'],['Corta-vento','amarelo',1,'100% poliéster']],
  calca:[['Calça jogger','cinza',1,'100% algodão'],['Calça jeans','azul',1,'99% algodão, 1% elastano'],['Legging','rosa',0,'90% poliamida, 10% elastano'],['Calça de moletom','marinho',1,'50% algodão, 50% poliéster']],
  bermuda:[['Bermuda de moletom','cinza',1,'50% algodão, 50% poliéster'],['Bermuda jeans','azul',1,'99% algodão, 1% elastano'],['Short estampado','amarelo',1,'100% algodão'],['Bermuda tactel','verde',0,'100% poliéster']],
  meia:[['Kit meias coloridas','lilas',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia antiderrapante','amarelo',1,'80% algodão, 18% poliamida, 2% elastano'],['Meia cano alto','branco',0,'80% algodão, 18% poliamida, 2% elastano'],['Meia de bichinho','rosa',1,'80% algodão, 18% poliamida, 2% elastano']]}};
const PRICES=[['ate50','Até R$ 50',0,50],['51a100','R$ 51 a R$ 100',51,100],['acima100','Acima de R$ 100',101,1e9]];
const EMPTY=()=>({price:[],colors:[],mats:[],av:'all',max:null});
/* Grupo de material: fibra principal da composição (ex.: "99% algodão, 1% elastano" → algodao; "50% algodão, 50% poliéster" → algodao-poliester) */
const MAT_LABEL={algodao:'Algodão',poliester:'Poliéster',poliamida:'Poliamida',la:'Lã',acrilico:'Acrílico',viscose:'Viscose',linho:'Linho'};
const norm=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const matGroup=m=>{const fs=[...String(m||'').matchAll(/(\d+)%\s*([^,\d]+)/g)].map(x=>[+x[1],norm(x[2].trim())]);if(!fs.length)return 'outro';fs.sort((a,b)=>b[0]-a[0]);return fs.length>1&&fs[0][0]===fs[1][0]?fs[0][1]+'-'+fs[1][1]:fs[0][1]};
const matLabel=g=>g.split('-').map((k,i)=>{const t=MAT_LABEL[k]||k;return i?t.toLowerCase():t}).join(' e ');const F={};const fOf=sec=>F[sec]||(F[sec]=EMPTY());
const model=(sec,id,m)=>{const r=MODELS[sec]?.[id]?.[m];return r?{name:r[0],color:r[1],ok:!!r[2],mat:r[3]}:null};
const itemName=i=>model(i.sec,i.id,i.m)?.name||prod(i.id).t;
const itemHex=i=>{const md=model(i.sec,i.id,i.m);return md?COLORS[md.color][1]:SECS[i.sec].c};
const minP=p=>Math.min(...Object.values(p.pr)),maxP=p=>Math.max(...Object.values(p.pr));
function match(sec,p,md){const f=fOf(sec),vals=Object.values(p.pr);
 if(f.price.length&&!f.price.some(k=>{const r=PRICES.find(x=>x[0]===k);return vals.some(v=>v>=r[2]&&v<=r[3])}))return false;
 if(f.max&&!vals.some(v=>v<=f.max))return false;
 if(f.colors.length&&!f.colors.includes(md.color))return false;
 if(f.mats.length&&!f.mats.includes(matGroup(md.mat)))return false;
 if(f.av==='ok'&&!md.ok||f.av==='off'&&md.ok)return false;return true}
const chip=(attr,val,on,inner)=>`<button type="button" class="chip" ${attr}="${val}" aria-pressed="${on}">${inner}</button>`;
const box=(attr,val,on,inner)=>`<label class="check"><input type="checkbox" ${attr}="${val}" ${on?'checked':''}>${inner}</label>`;
function filtersHTML(sec){const f=fOf(sec),cols=[...new Set(ids(sec).flatMap(t=>MODELS[sec][t].map(r=>r[1])))],mats=[...new Set(ids(sec).flatMap(t=>MODELS[sec][t].map(r=>matGroup(r[3]))))].sort((a,b)=>matLabel(a).localeCompare(matLabel(b),'pt-BR'));
 return `<div class="fg"><span>Faixa de preço</span><div class="checks">${PRICES.map(r=>box('data-fp',r[0],f.price.includes(r[0]),r[1])).join('')}</div></div>
 <div class="fg"><span>Quanto quer pagar?</span><div class="budget"><b>Até R$</b><input id="fMax-${sec}" inputmode="decimal" placeholder="ex.: 95" value="${f.max?String(f.max).replace('.',','):''}" aria-label="Valor máximo em reais"></div><span class="small mut">Mostra peças com algum tamanho até esse valor.</span></div>
 <div class="fg"><span>Cores</span><div class="checks">${cols.map(c=>box('data-fc',c,f.colors.includes(c),`<i class="dot" style="background:${COLORS[c][1]}"></i>${COLORS[c][0]}`)).join('')}</div></div>
 <div class="fg"><span>Material</span><div class="checks">${mats.map(g=>box('data-fm',g,f.mats.includes(g),matLabel(g))).join('')}</div></div>
 <div class="fg"><span>Disponibilidade</span><div class="chips">${[['all','Todas'],['ok','Disponíveis'],['off','Indisponíveis']].map(([k,t])=>chip('data-fa',k,f.av===k,t)).join('')}</div></div>
 <div class="fend"><span class="small mut" id="fCount-${sec}"></span><button type="button" class="linkbtn" data-fclear>Limpar filtros</button></div>`}
function renderCatalog(sec){const S=SECS[sec],el=$(`[data-v="${sec}"]`);
 el.style.setProperty('--ac',S.c);el.style.setProperty('--on',S.on);
 el.innerHTML=`<div class="hero band"><div class="wrap"><div><h1>${S.t}</h1><p>${S.lead}</p></div>${groupArt(520,260,ART[sec],'#fff')}</div></div>
 <div class="filters"><div class="wrap" id="fBar-${sec}">${filtersHTML(sec)}</div></div>
 <div class="band"><div class="wrap"><nav class="cats" aria-label="Tipos de peça"><a class="chip" href="#${sec}" ${CUR[sec]?'':'aria-current="page"'}>Tudo</a>${ORDER.map(id=>`<a class="chip" href="#${sec}-${SLUG[id]}" data-cat="${id}" ${CUR[sec]===id?'aria-current="page"':''}>${prod(id).n}</a>`).join('')}</nav>
 <p class="small mut" style="margin:0 0 20px">Modelos, cores, materiais e estoque são exemplos para o portfólio.</p><div id="rows-${sec}"></div>
 </div></div>`;
 const bar=$('#fBar-'+sec),tg=(a,v,on)=>{const i=a.indexOf(v);if(on&&i<0)a.push(v);if(!on&&i>=0)a.splice(i,1)};
 bar.addEventListener('change',e=>{const c=e.target,f=fOf(sec);if(c.type!=='checkbox')return;
  if(c.dataset.fp)tg(f.price,c.dataset.fp,c.checked);if(c.dataset.fc)tg(f.colors,c.dataset.fc,c.checked);if(c.dataset.fm)tg(f.mats,c.dataset.fm,c.checked);renderRows(sec)});
 bar.addEventListener('input',e=>{if(e.target.id!=='fMax-'+sec)return;const raw=e.target.value.replace(/[^\d,\.]/g,'').replace(',','.'),v=parseFloat(raw);
  fOf(sec).max=v>0?v:null;clearTimeout(bar.t);bar.t=setTimeout(()=>renderRows(sec),200)});
 bar.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const f=fOf(sec);
  if(b.dataset.fa){f.av=b.dataset.fa;bar.querySelectorAll('[data-fa]').forEach(x=>x.setAttribute('aria-pressed',x===b))}
  else if(b.hasAttribute('data-fclear')){F[sec]=EMPTY();bar.innerHTML=filtersHTML(sec)}else return;renderRows(sec)});
 renderRows(sec)}
function renderRows(sec){let n=0;const S=SECS[sec];
 const html=ids(sec).map(id=>{const p=prod(id),list=MODELS[sec][id].map((r,m)=>({m,...model(sec,id,m)})).filter(md=>match(sec,p,md));if(!list.length)return '';n+=list.length;
  return `<section class="rowsec"><div class="rowhead"><h2>${p.n}</h2><span class="small mut">${minP(p)===maxP(p)?'Preço único ':'De '}${brl(minP(p))}${minP(p)===maxP(p)?'':' a '+brl(maxP(p))}</span></div><div class="grid4">${list.map(md=>`<article class="tag${md.ok?'':' off'}" data-p="${id}" data-m="${md.m}">
   <div class="pic" style="color:${COLORS[md.color][1]}">${garment(p.s)}${md.ok?'':'<span class="badge">Indisponível</span>'}</div>
   <h3>${esc(md.name)}</h3>
   <div class="meta"><span><i class="dot" style="background:${COLORS[md.color][1]}"></i>${COLORS[md.color][0]}</span><span class="mat">${esc(md.mat)}</span></div>${fOf(sec).max&&md.ok?`<span class="fit">No seu valor: ${SIZES.filter(z=>p.pr[z]<=fOf(sec).max).join(', ')}</span>`:''}
   <div><span class="from">${minP(p)===maxP(p)?'Preço único':'A partir de'}</span><div class="price">${brl(minP(p))}</div></div>
   <div class="buy">${md.ok?`<button class="btn ghost" data-mode="add" style="flex:1 1 150px">Adicionar ao carrinho</button><button class="btn ac" data-mode="buy" style="flex:1 1 100px">Comprar</button>`:`<button class="btn ghost" disabled style="flex:1">Indisponível no momento</button>`}</div>
  </article>`).join('')}</div></section>`}).join('');
 const box=$('#rows-'+sec);
 box.innerHTML=html||`<div class="okmsg" style="margin-bottom:24px">Nenhuma peça combina com esses filtros. <button class="linkbtn" data-fclear2>Limpar filtros</button></div>`;
 $('#fCount-'+sec).textContent=`${n} ${n===1?'peça encontrada':'peças encontradas'}`;
 box.querySelector('[data-fclear2]')?.addEventListener('click',()=>{F[sec]=EMPTY();$('#fBar-'+sec).innerHTML=filtersHTML(sec);renderRows(sec)});
 box.querySelectorAll('[data-mode]').forEach(b=>b.addEventListener('click',()=>{const t=b.closest('.tag');pick(sec,t.dataset.p,+t.dataset.m,b.dataset.mode)}))}

/* Janela de escolha: tamanho e quantidade */
function pick(sec,pid,m,mode){const p=prod(pid),S=SECS[sec],md=model(sec,pid,m),hex=COLORS[md.color][1];let size='',q=1;
 modal(`<div class="pick"><div class="mini" style="background:color-mix(in srgb,${S.c} 10%,var(--bg));color:${hex}">${garment(p.s)}</div><div><h3>${esc(md.name)}</h3><span class="small mut">${S.t} · ${COLORS[md.color][0]}</span><div class="small" style="margin-top:2px"><b>Material:</b> ${esc(md.mat)}</div></div></div>
 <div><div class="small mut" style="margin-bottom:6px">Escolha o tamanho</div><div class="sizes" id="pkS">${SIZES.map(z=>`<button type="button" aria-pressed="false" data-z="${z}">${z}<br><span class="small" style="font-weight:400">${brl(p.pr[z])}</span></button>`).join('')}</div></div>
 <div class="line" style="align-items:center"><div><div class="small mut" style="margin-bottom:6px">Quantidade</div><div class="qty" style="width:max-content"><button type="button" data-d="-1" aria-label="Diminuir">−</button><output id="pkQ">1</output><button type="button" data-d="1" aria-label="Aumentar">+</button></div></div>
 <div style="text-align:right"><span class="small mut">Total</span><div class="price" id="pkT">—</div></div></div>
 <p class="err" id="pkE"></p>
 <div class="row"><button type="button" class="btn ghost" data-close>Cancelar</button><button type="button" class="btn ac" id="pkGo" style="--ac:${S.c}">${mode==='buy'?'Comprar agora':'Adicionar ao carrinho'}</button></div>`);
 const box=$('#modalBox'),upd=()=>{$('#pkQ').textContent=q;$('#pkT').textContent=size?brl(p.pr[size]*q):'—'};
 box.querySelectorAll('[data-z]').forEach(b=>{b.style.minWidth='64px';b.addEventListener('click',()=>{size=b.dataset.z;box.querySelectorAll('[data-z]').forEach(x=>x.setAttribute('aria-pressed',x===b));$('#pkE').textContent='';upd()})});
 box.querySelectorAll('[data-d]').forEach(b=>b.addEventListener('click',()=>{q=Math.max(1,Math.min(99,q+ +b.dataset.d));upd()}));
 $('#pkGo').addEventListener('click',()=>{if(!size){$('#pkE').textContent='Escolha um tamanho.';return}
  const it={sec,id:pid,m,size,q};
  if(mode==='buy'){setBuy(it);closeModal();return proceed()}
  const f=cart.find(i=>i.sec===sec&&i.id===pid&&i.m===m&&i.size===size);f?f.q=Math.min(99,f.q+q):cart.push(it);saveCart();
  modal(`<div class="okline"><svg viewBox="0 0 28 28" aria-hidden="true"><circle cx="14" cy="14" r="14" fill="var(--blue)"/><path d="M8 14.5 12 18.5 20 10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>${q}× ${esc(md.name)} ${size} no carrinho</div>
  <h2>Deseja continuar comprando ou ir para o carrinho?</h2>
  <div class="row"><button type="button" class="btn ghost" data-close>Continuar comprando</button><button type="button" class="btn ac" id="goCart">Ir para o carrinho</button></div>`);
  $('#goCart').addEventListener('click',()=>{closeModal();openCart(true)})})}

/* ---------- Carrinho ---------- */
function renderCart(){const n=cart.reduce((a,i)=>a+i.q,0);$('#cartCount').textContent=n;
 $('#cartList').innerHTML=cart.length?cart.map((i,k)=>{const p=prod(i.id),S=SECS[i.sec];return `<div class="ci"><div class="mini" style="background:color-mix(in srgb,${S.c} 10%,var(--bg));color:${itemHex(i)}">${garment(p.s)}</div>
  <div><b>${esc(itemName(i))}</b> <span class="small mut">${S.t} · ${i.size}</span><div class="qty" style="width:max-content;margin-top:6px"><button data-k="${k}" data-d="-1" aria-label="Diminuir">−</button><output>${i.q}</output><button data-k="${k}" data-d="1" aria-label="Aumentar">+</button></div></div>
  <div style="text-align:right"><b class="nowrap">${brl(price(i)*i.q)}</b><br><button class="linkbtn small" data-rm="${k}">Remover</button></div></div>`}).join(''):'<p class="mut">Seu carrinho está vazio. Escolha uma peça nas seções Masculino, Feminino ou Infantil.</p>';
 $('#cartSub').textContent=brl(subOf(cart));$('#checkoutBtn').disabled=!cart.length;$('#clearBox').hidden=!cart.length;askClear(false)}
function askClear(v){$('#clearAsk').hidden=!v;$('#clearCart').hidden=v;if(v)$('#clearNo').focus()}
$('#clearCart').addEventListener('click',()=>askClear(true));
$('#clearNo').addEventListener('click',()=>{askClear(false);$('#clearCart').focus()});
$('#clearYes').addEventListener('click',()=>{const n=cart.reduce((a,i)=>a+i.q,0);cart=[];saveCart();toast(`Carrinho esvaziado: ${n} ${n===1?'peça removida':'peças removidas'}.`);$('#cartClose').focus()});
$('#cartList').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.rm!=null)cart.splice(+b.dataset.rm,1);else if(b.dataset.d){const i=cart[+b.dataset.k];i.q+=+b.dataset.d;if(i.q<1)cart.splice(+b.dataset.k,1)}saveCart()});
const openCart=v=>{$('#drawer').hidden=!v;$('#scrim').hidden=!v;askClear(false)};
$('#cartOpen').addEventListener('click',()=>openCart(true));$('#cartClose').addEventListener('click',()=>openCart(false));$('#scrim').addEventListener('click',()=>openCart(false));
$('#checkoutBtn').addEventListener('click',()=>{openCart(false);toCheckout()});
function toCheckout(){setBuy(null);proceed()}
function proceed(){if(!items().length)return toast('Adicione pelo menos uma peça.');if(user||guest)return go('pagamento');askGuest()}
function askGuest(){const c=ct();
 modal(`<h2>Como você quer finalizar?</h2>
 <p class="mut" style="margin:0">Compre sem cadastro: só precisamos de um contato para avisar sobre o pedido (confirmação, nota fiscal, entrega e imprevistos).</p>
 <form id="gF" novalidate>
  <label>Nome de quem recebe<input id="g-nome" autocomplete="name" value="${esc(c.nome)}"></label>
  <label>E-mail<input id="g-email" type="email" autocomplete="email" value="${esc(c.email)}"></label>
  <label>Telefone (celular)<input id="g-tel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" value="${esc(c.tel)}"></label>
  ${prefHTML('g',c.pref)}
  <p class="err" id="g-err"></p><button class="btn ac">Comprar sem cadastro</button>
  <div class="or">ou</div>
  <button type="button" class="btn ghost" id="gLogin">Entrar ou criar uma conta</button></form>
 <p class="small mut" style="margin:0">Atendimento WarnG Shop: ${STORE.tel} · ${STORE.email}</p>`);
 bindTel('g-tel');
 $('#gF').addEventListener('submit',e=>{e.preventDefault();const n={nome:$('#g-nome').value.trim(),email:$('#g-email').value.trim(),tel:$('#g-tel').value,pref:prefOf('g')},er=ctErr(n);
  if(er)return $('#g-err').textContent=er;guest=n.email;store.set('guest',guest);ck.ct=n;store.set('ck',{...ck,card:{}});closeModal();go('pagamento')});
 $('#gLogin').addEventListener('click',()=>{closeModal();store.set('back','pagamento');go('entrar')})}
/* Contato do pedido (cliente logado ou sem cadastro) */
const STORE={tel:'(11) 3456-7890',email:'atendimento@warngshop.com.br'};
const PREFS=[['email','E-mail'],['tel','Telefone'],['ambos','Os dois']];
const prefTxt=k=>({email:'e-mail',tel:'telefone',ambos:'e-mail e telefone'})[k]||'e-mail';
const maskTel=v=>{const d=digits(v).slice(0,11);if(d.length<3)return d.length?'('+d:'';const a=`(${d.slice(0,2)}) `,r=d.slice(2);return a+(d.length<=10?r.replace(/(\d{4})(\d)/,'$1-$2'):r.replace(/(\d{5})(\d)/,'$1-$2'))};
const telOk=v=>{const d=digits(v);return /^[1-9][1-9]\d{8}$/.test(d)||/^[1-9][1-9]9\d{8}$/.test(d)};
const bindTel=id=>{const i=$('#'+id);i.addEventListener('input',()=>i.value=maskTel(i.value))};
const prefHTML=(p,v)=>`<fieldset class="prefs"><legend>Como prefere receber os avisos?</legend><div class="opts">${PREFS.map(([k,t])=>`<label class="opt"><input type="radio" name="${p}-pref" value="${k}" ${v===k?'checked':''}><span>${t}</span></label>`).join('')}</div></fieldset>`;
const prefOf=p=>$(`[name="${p}-pref"]:checked`)?.value||'ambos';
function ct(){const c=ck.ct||{};return{nome:c.nome||user?.nome||'',email:user?user.email:(c.email||guest||''),tel:c.tel||user?.tel||'',pref:c.pref||'ambos'}}
function ctErr(c){if(c.nome.trim().length<3)return 'Informe o nome de quem vai receber.';if(!emailOk(c.email))return 'Digite um e-mail válido.';if(!telOk(c.tel))return 'Digite um telefone válido com DDD.';return ''}
function modal(h){$('#modalBox').innerHTML=h;$('#modal').hidden=false;$('#scrim').hidden=false;$('#modalBox').querySelectorAll('[data-close]').forEach(b=>b.addEventListener('click',closeModal));setTimeout(()=>$('#modalBox input')?.focus(),30)}
function closeModal(){$('#modal').hidden=true;$('#scrim').hidden=$('#drawer').hidden}
$('#modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){closeModal();openCart(false)}});

/* ---------- Tela 5: pagamento ---------- */
const FRETE={PAC:{v:19.9,p:'8 a 12 dias úteis'},SEDEX:{v:34.9,p:'3 a 5 dias úteis'}};
const freteVal=()=>ck.frete==='PAC'&&sub()>=299?0:FRETE[ck.frete].v;
const total=()=>sub()+freteVal();
const MET={pix:'PIX',credito:'Cartão de crédito',debito:'Cartão de débito',parcelado:'Crédito parcelado',boleto:'Boleto bancário'};
const maxParc=()=>Math.max(2,Math.min(10,Math.floor(total()/20)));
const email=()=>ct().email;
function summaryHTML(btn){return `<aside class="summary"><h3>Resumo do pedido</h3>${buyNow?'<p class="small mut" style="margin:0">Compra direta deste produto. Seu carrinho continua salvo.</p>':''}<div class="items">${items().map(i=>`<div class="line"><span>${i.q}× ${esc(itemName(i))} ${SECS[i.sec].t.toLowerCase()} ${i.size}</span><span>${brl(price(i)*i.q)}</span></div>`).join('')}</div>
 <div class="line"><span>Subtotal</span><span>${brl(sub())}</span></div><div class="line"><span>Frete ${ck.frete}</span><span id="sumFrete">${freteVal()?brl(freteVal()):'Grátis'}</span></div>
 <div class="line total"><span>Total</span><span id="sumTot">${brl(total())}</span></div><p class="small mut" id="sumParc" style="margin:0">${ck.met==='parcelado'?`${ck.parc}× de ${brl(total()/ck.parc)} sem juros`:'PAC grátis em compras a partir de R$ 299,00.'}</p>${btn}</aside>`}
function cardFields(){const c=ck.card||{};return `<label>Número do cartão<input id="k-num" inputmode="numeric" autocomplete="cc-number" placeholder="0000 0000 0000 0000" value="${esc(c.num)}"></label>
 <label>Nome impresso<input id="k-nome" autocomplete="cc-name" value="${esc(c.nome)}"></label>
 <div class="row"><label>Validade<input id="k-val" inputmode="numeric" placeholder="MM/AA" autocomplete="cc-exp" value="${esc(c.val)}"></label><label>CVV<input id="k-cvv" inputmode="numeric" maxlength="4" autocomplete="cc-csc"></label></div>`}
function payPanel(){const m=ck.met;
 if(m==='pix')return '<p style="margin:0">O QR Code e o código copia-e-cola aparecem depois que você confirmar. A aprovação é imediata e o código vale por 30 minutos.</p>';
 if(m==='boleto')return `<p style="margin:0">Vencimento em 3 dias úteis. A compensação leva até 2 dias úteis e o envio começa depois dela.</p>${user&&user.cpf?'':`<label>CPF do pagador<input id="b-cpf" inputmode="numeric" maxlength="14" value="${esc(ck.cpf)}"></label>`}`;
 return cardFields()+(m==='parcelado'?`<label>Parcelas<select id="k-parc">${Array.from({length:maxParc()-1},(_,i)=>i+2).map(n=>`<option value="${n}" ${+ck.parc===n?'selected':''}>${n}× de ${brl(total()/n)} sem juros</option>`).join('')}</select></label>`:'')}
function renderPay(){const el=$('[data-v="pagamento"]');const end=Object.keys(ck.end||{}).length?ck.end:(user?.end||{});
 if(ck.met==='parcelado')ck.parc=Math.min(Math.max(2,+ck.parc||2),maxParc());
 el.innerHTML=`<div class="band"><div class="wrap"><h1 style="margin-bottom:24px">Pagamento</h1><div class="checkout"><form id="payF" novalidate style="gap:18px">
 <div class="step"><h3><span>1</span>Contato</h3>${user?'':'<p class="small mut" style="margin:0">Comprando sem cadastro. Os avisos do pedido vão para o contato abaixo.</p>'}
  <div class="row"><label>Nome de quem recebe<input id="ct-nome" autocomplete="name" value="${esc(ct().nome)}"></label><label>Telefone (celular)<input id="ct-tel" inputmode="tel" autocomplete="tel" placeholder="(00) 00000-0000" value="${esc(ct().tel)}"></label></div>
  ${user?`<p style="margin:0">E-mail da conta: <b>${esc(user.email)}</b></p>`:`<label>E-mail<input id="ct-email" type="email" autocomplete="email" value="${esc(ct().email)}"></label>`}
  ${prefHTML('ct',ct().pref)}</div>
 <div class="step"><h3><span>2</span>Endereço de entrega</h3>${addrHTML('d',end)}</div>
 <div class="step"><h3><span>3</span>Envio pelos Correios</h3><div class="opts">${Object.entries(FRETE).map(([k,f])=>`<label class="opt"><input type="radio" name="frete" value="${k}" ${ck.frete===k?'checked':''}><span>${k} · ${k==='PAC'&&sub()>=299?'Grátis':brl(f.v)}<small>${f.p}</small></span></label>`).join('')}</div></div>
 <div class="step"><h3><span>4</span>Forma de pagamento</h3><div class="opts">${Object.entries(MET).map(([k,t])=>`<label class="opt"><input type="radio" name="met" value="${k}" ${ck.met===k?'checked':''}><span>${t}</span></label>`).join('')}</div><div id="panel" style="display:grid;gap:12px">${payPanel()}</div></div>
 <p class="err" id="p-err"></p></form>${summaryHTML('<button class="btn ac" id="toReview">Revisar pedido</button><a class="small" href="#masculino" style="color:var(--ink)">Continuar comprando</a>')}</div></div></div>`;
 bindAddr('d');bindPanel();
 bindTel('ct-tel');
 const keep=()=>{ck.end=readAddr('d');ck.ct={nome:$('#ct-nome').value.trim(),email:user?user.email:$('#ct-email').value.trim(),tel:$('#ct-tel').value,pref:prefOf('ct')};if(!user&&emailOk(ck.ct.email)){guest=ck.ct.email;store.set('guest',guest)}grabCard()};
 el.querySelectorAll('[name=frete],[name=met]').forEach(r=>r.addEventListener('change',()=>{keep();ck[r.name]=r.value;store.set('ck',{...ck,card:{}});renderPay()}));
 $('#toReview').addEventListener('click',()=>{keep();const e=validatePay();$('#p-err').textContent=e;if(!e){store.set('ck',{...ck,card:{}});go('confirmacao')}else toast(e)})}
function bindPanel(){const n=$('#k-num'),v=$('#k-val'),b=$('#b-cpf'),pc=$('#k-parc');
 n?.addEventListener('input',()=>n.value=maskCard(n.value));v?.addEventListener('input',()=>v.value=maskVal(v.value));b?.addEventListener('input',()=>b.value=maskCPF(b.value));
 pc?.addEventListener('change',()=>{ck.parc=+pc.value;$('#sumParc').textContent=`${ck.parc}× de ${brl(total()/ck.parc)} sem juros`})}
function grabCard(){if($('#k-num'))ck.card={num:$('#k-num').value,nome:$('#k-nome').value.trim(),val:$('#k-val').value,cvv:$('#k-cvv').value};if($('#k-parc'))ck.parc=+$('#k-parc').value;if($('#b-cpf'))ck.cpf=$('#b-cpf').value}
function validatePay(){const ce=ctErr(ct());if(ce)return ce;if(!addrOk(ck.end))return 'Complete o endereço de entrega.';
 if(['credito','debito','parcelado'].includes(ck.met)){const c=ck.card,n=digits(c.num),[mm,aa]=(c.val||'').split('/').map(Number),now=new Date();
  if(!luhn(n))return 'Número do cartão inválido.';if(c.nome.length<3)return 'Informe o nome impresso no cartão.';
  if(!mm||mm>12||!aa||new Date(2000+aa,mm,0)<new Date(now.getFullYear(),now.getMonth(),1))return 'Validade do cartão inválida ou vencida.';
  if(!/^\d{3,4}$/.test(c.cvv))return 'CVV inválido.'}
 if(ck.met==='boleto'&&!(user&&user.cpf)&&!cpfOk(ck.cpf))return 'Informe um CPF válido para o boleto.';return ''}

/* ---------- Tela 6: confirmação dos dados ---------- */
function payLine(){const c=ck.card||{},n=digits(c.num);
 if(['credito','debito','parcelado'].includes(ck.met))return `${MET[ck.met]} · ${brand(n)} final ${n.slice(-4)}<br>${esc(c.nome)}${ck.met==='parcelado'?`<br>${ck.parc}× de ${brl(total()/ck.parc)} sem juros`:''}`;
 return MET[ck.met]+(ck.met==='boleto'?'<br>Vencimento em 3 dias úteis':'<br>Aprovação imediata')}
function renderReview(){const el=$('[data-v="confirmacao"]');
 el.innerHTML=`<div class="band"><div class="wrap"><h1>Confira antes de pagar</h1><p class="mut">Revise a forma de pagamento e os dados da entrega.</p><div class="checkout" style="margin-top:20px"><div style="display:grid;gap:16px">
  <div class="step"><div class="line"><h3>Forma de pagamento</h3><button class="linkbtn" data-edit>Editar</button></div><p style="margin:0">${payLine()}</p></div>
  <div class="step"><div class="line"><h3>Entrega</h3><button class="linkbtn" data-edit>Editar</button></div><p style="margin:0">${addrText(Object.fromEntries(Object.entries(ck.end).map(([k,v])=>[k,esc(v)])))}</p><p class="mut" style="margin:0">Correios ${ck.frete} · ${FRETE[ck.frete].p}</p></div>
  <div class="step"><div class="line"><h3>Contato</h3><button class="linkbtn" data-edit>Editar</button></div><p style="margin:0">${esc(ct().nome)}${user?'':' <span class="small mut">(sem cadastro)</span>'}<br>${esc(ct().email)}<br>${esc(ct().tel)}</p><p class="mut" style="margin:0">Avisos do pedido por ${prefTxt(ct().pref)}</p></div>
  ${closed?`<p class="err">A loja está fechada hoje (${closed}). Você poderá confirmar ${nextOpen()}.</p>`:''}
 </div>${summaryHTML(`<button class="btn ac" id="payNow" ${closed?'disabled':''}>Confirmar pagamento de ${brl(total())}</button>`)}</div></div></div>`;
 el.querySelectorAll('[data-edit]').forEach(b=>b.addEventListener('click',()=>go('pagamento')));
 $('#payNow').addEventListener('click',()=>{const b=$('#payNow');b.disabled=true;b.textContent='Processando…';setTimeout(placeOrder,1100)})}
function placeOrder(){const n=digits(ck.card?.num),d=new Date(),prazo=new Date();prazo.setDate(prazo.getDate()+(ck.frete==='PAC'?14:6));
 lastOrder={id:'WG'+String(Date.now()).slice(-7),data:d.toLocaleString('pt-BR'),met:ck.met,parc:ck.parc,final:n.slice(-4),bandeira:brand(n),itens:items(),sub:sub(),frete:freteVal(),total:total(),freteT:ck.frete,end:ck.end,email:email(),nome:ct().nome,tel:ct().tel,pref:ct().pref,conta:!!user,prev:prazo.toLocaleDateString('pt-BR')};
 const orders=store.get('orders',[]);orders.unshift(lastOrder);store.set('orders',orders.slice(0,20));store.set('last',lastOrder);
 if(buyNow)setBuy(null);else{cart=[];saveCart()}ck.card={};store.set('ck',{...ck,card:{}});go('concluido')}

/* ---------- Tela 7: pagamento confirmado ---------- */
function qr(seed){let s=0;for(const c of seed)s=(s*31+c.charCodeAt(0))>>>0;const N=25,cells=[];const rnd=()=>(s=(s*1103515245+12345)>>>0)/4294967296;
 const fin=(x,y)=>[[0,0],[N-7,0],[0,N-7]].some(([a,b])=>x>=a&&x<a+7&&y>=b&&y<b+7);
 for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!fin(x,y)&&rnd()>.5)cells.push(`M${x} ${y}h1v1h-1z`);
 const f=([a,b])=>`<path d="M${a} ${b}h7v7h-7zM${a+1} ${b+1}v5h5v-5z" fill-rule="evenodd"/><rect x="${a+2}" y="${b+2}" width="3" height="3"/>`;
 return `<svg class="qr" viewBox="0 0 ${N} ${N}" role="img" aria-label="QR Code PIX de demonstração"><g fill="#141414"><path d="${cells.join('')}"/>${[[0,0],[N-7,0],[0,N-7]].map(f).join('')}</g></svg>`}
function renderDone(){const o=lastOrder,el=$('[data-v="concluido"]');const pend=o.met==='pix'||o.met==='boleto';
 const pix='00020126580014BR.GOV.BCB.PIX0136warngshop-demo-'+o.id.toLowerCase()+'5204000053039865406'+o.total.toFixed(2)+'5802BR5910WARNG SHOP6009SAO PAULO6304DEMO';
 const bol=('23790.'+o.id.slice(2,7)+' 60000.'+o.id.slice(-6)+' 12345.678901 1 '+String(Math.round(o.total*100)).padStart(14,'0')).replace(/[^\d. ]/g,'0');
 el.innerHTML=`<div class="band"><div class="wrap done"><div class="seal">
  <svg viewBox="0 0 96 96" aria-hidden="true"><circle cx="48" cy="48" r="44" fill="#fff"/><path d="M28 50 42 63 69 35" fill="none" stroke="var(--blue)" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/></svg>
  <h1>${pend?'Pedido recebido!':'Pagamento aprovado!'}</h1>
  <p style="margin:0;font-size:18px">Pedido <b>${o.id}</b> · ${brl(o.total)}<br>${o.met==='pix'?'Pague o PIX abaixo para liberar o envio.':o.met==='boleto'?'Pague o boleto até o vencimento para liberar o envio.':`${MET[o.met]} ${esc(o.bandeira)} final ${o.final}${o.met==='parcelado'?` em ${o.parc}× de ${brl(o.total/o.parc)}`:''}.`}</p>
  <p style="margin:0">${o.pref==='tel'?`Enviamos a confirmação por mensagem para <b>${esc(o.tel)}</b>`:o.pref==='ambos'?`Enviamos a confirmação para <b>${esc(o.email)}</b> e por mensagem para <b>${esc(o.tel||'')}</b>`:`Enviamos a confirmação para <b>${esc(o.email)}</b>`}. A nota fiscal, o código de rastreio dos Correios, a data de entrega e qualquer imprevisto chegam pelo mesmo canal.</p>
  <p style="margin:0;border-top:1px solid rgba(255,255,255,.35);padding-top:12px">Precisa falar com a loja? Telefone ${STORE.tel} · ${STORE.email}</p>
 </div><div style="display:grid;gap:18px">
  ${o.met==='pix'?`<div class="step"><h3>Pague com PIX</h3>${qr(o.id)}<div class="code" id="cpy">${esc(pix)}</div><button class="btn" data-copy>Copiar código PIX</button><p class="small mut" style="margin:0">Código de demonstração, não é um PIX real.</p></div>`:''}
  ${o.met==='boleto'?`<div class="step"><h3>Boleto bancário</h3><div class="code" id="cpy">${esc(bol)}</div><button class="btn" data-copy>Copiar linha digitável</button><p class="small mut" style="margin:0">Linha de demonstração, não é um boleto real.</p></div>`:''}
  <div class="step"><h3>Acompanhe seu pedido</h3><ol class="tl">
   <li class="ok"><b>Pedido recebido</b><br><span class="small mut">${o.data}</span></li>
   <li class="${pend?'':'ok'}"><b>Pagamento ${pend?'aguardando':'confirmado'}</b></li>
   <li><b>Nota fiscal emitida</b><br><span class="small mut">Enviada por e-mail</span></li>
   <li><b>Postado nos Correios (${o.freteT})</b><br><span class="small mut">Código de rastreio por e-mail</span></li>
   <li><b>Entrega prevista até ${o.prev}</b><br><span class="small mut">${esc(o.end.rua)}, ${esc(o.end.num)} · ${esc(o.end.cidade)}/${esc(o.end.uf)}</span></li></ol></div>
  <a class="btn ac" href="#masculino" style="text-align:center;text-decoration:none;display:block">Continuar comprando</a>
 </div></div></div>`;
 el.querySelector('[data-copy]')?.addEventListener('click',async e=>{try{await navigator.clipboard.writeText($('#cpy').textContent);toast('Copiado!')}catch(err){toast('Selecione o código e copie manualmente.')}})}

/* ---------- Navegação ---------- */
const VIEWS=['entrar','masculino','feminino','infantil','pagamento','confirmacao','concluido'];
function go(v){if(location.hash==='#'+v)show();else location.hash=v}
function show(){let v=location.hash.slice(1),cat=null;openCart(false);closeMenus();const mm=v.match(/^(masculino|feminino|infantil)-([a-z]+)$/);if(mm){v=mm[1];cat=CAT[mm[2]]||null}if(!VIEWS.includes(v))v=user?'masculino':'entrar';
 if((v==='pagamento'||v==='confirmacao')&&!items().length){v=lastOrder&&v==='confirmacao'?'concluido':'masculino'}
 if(v==='pagamento'&&!user&&!guest){askGuest();v='masculino'}
 if(v==='confirmacao'&&validatePay())v='pagamento';
 if(v==='concluido'&&!lastOrder)v='masculino';
 if(SECS[v]){CUR[v]=cat;renderCatalog(v)}if(v==='pagamento')renderPay();if(v==='confirmacao')renderReview();if(v==='concluido')renderDone();
 $$('main>section').forEach(s=>s.hidden=s.dataset.v!==v);$$('[data-nav]').forEach(a=>a.classList.toggle('on',a.dataset.nav===v));$$('.menu a').forEach(a=>a.getAttribute('href')===location.hash?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=v==='entrar'?'WarnG Shop':`WarnG Shop · ${({masculino:'Masculino',feminino:'Feminino',infantil:'Infantil',pagamento:'Pagamento',confirmacao:'Confirmação',concluido:'Pedido confirmado'})[v]}${cat?' · '+prod(cat).n:''}`;
 const cs=cat&&$(`[data-v="${v}"] .cats`);window.scrollTo(0,cs?cs.getBoundingClientRect().top+scrollY-$('.top').offsetHeight-16:0)}
/* Menus das abas (setinha) */
$('#nav').innerHTML=Object.entries(SECS).map(([k,S],i)=>`<div class="navi" data-nav="${k}"><a href="#${k}">${S.t}</a><button type="button" class="caret" aria-expanded="false" aria-controls="menu-${k}" aria-label="Tipos de peça em ${S.t}"><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>
 <div class="menu${i===2?' end':''}" id="menu-${k}" hidden><a href="#${k}">Ver tudo em ${S.t}</a>${ORDER.map(id=>`<a href="#${k}-${SLUG[id]}">${prod(id).n}</a>`).join('')}</div></div>`).join('');
function closeMenus(){$$('.caret').forEach(c=>{c.setAttribute('aria-expanded','false');$('#'+c.getAttribute('aria-controls')).hidden=true})}
$('#nav').addEventListener('click',e=>{const c=e.target.closest('.caret');if(c){const open=c.getAttribute('aria-expanded')==='true';closeMenus();if(!open){c.setAttribute('aria-expanded','true');$('#'+c.getAttribute('aria-controls')).hidden=false}return}
 if(e.target.closest('.menu a'))closeMenus()});
$('#nav').addEventListener('keydown',e=>{const m=e.target.closest('.navi');if(!m)return;const links=[...m.querySelectorAll('.menu a')],i=links.indexOf(e.target);
 if(e.key==='ArrowDown'){e.preventDefault();if(e.target.classList.contains('caret')){e.target.click();if(e.target.getAttribute('aria-expanded')==='false')e.target.click()}links[(i+1)%links.length].focus()}
 if(e.key==='ArrowUp'&&i>=0){e.preventDefault();links[(i-1+links.length)%links.length].focus()}
 if(e.key==='Escape'){closeMenus();m.querySelector('.caret').focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.navi'))closeMenus()});
addEventListener('hashchange',show);
renderAcct();renderCart();show();
}
