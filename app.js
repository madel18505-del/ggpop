let cart=DB.get('cart',{}),wish=DB.get('wish',[]),coupon=null,q='',cat='',sort='popular';
const live=()=>products().filter(p=>p.active);
const card=p=>`<article><a href="#p-${p.id}">${pic(p)}<h3>${esc(p.name)}</h3></a><small>${esc(p.platform)} · ${esc(p.cat)} · ★${p.rating} · ${p.stock>0?'In stock':'Sold out'}</small><p><b>${money(final(p))}</b> ${p.discount?`<s>${money(p.price)}</s> -${p.discount}%`:''}</p><a href="#p-${p.id}">View details</a> <button data-add="${p.id}" ${p.stock>0?'':'disabled'}>Add to cart</button> <button data-wish="${p.id}" aria-label="Wishlist">${wish.includes(p.id)?'♥':'♡'}</button></article>`;
const grid=a=>a.length?`<div class="grid">${a.map(card).join('')}</div>`:'<p>Nothing here yet.</p>';
const hero=t=>`<header class="hero ${t.split(' ')[0].toLowerCase()}"><h1>${t}</h1></header>`;
const field=(n,t='text',x='')=>`<label>${n}<input name="${n}" type="${t}" required ${x}></label>`;
const form=(id,title,fields,btn)=>hero(title)+`<form id="${id}" class="box">${fields}<button>${btn}</button><p role="status"></p></form>`;
const lines=()=>Object.entries(cart).map(([id,n])=>({p:live().find(p=>p.id==id),n})).filter(l=>l.p);
const sum=()=>{const s=lines().reduce((a,l)=>a+final(l.p)*l.n,0),d=coupon?s*coupon.pct/100:0;return{s,d,t:s-d}};
function list(type){let a=live().filter(p=>(!type||p.type==type)&&(!cat||p.cat==cat)&&p.name.toLowerCase().includes(q));
a.sort((x,y)=>sort=='low'?final(x)-final(y):sort=='high'?final(y)-final(x):y.sold-x.sold);return grid(a)}
function view(){const [r,id]=(location.hash.slice(1)||'home').split('-'),all=live(),c=content();
$('#banner').textContent=c.banner;$('#count').textContent=lines().reduce((a,l)=>a+l.n,0);
let h;
if(r=='home'){const sec=(t,a)=>`<h2>${t}</h2>`+grid(a.slice(0,4)),by=t=>all.filter(p=>p.type==t).sort((a,b)=>b.featured-a.featured);
h=`<header class="hero home"><div><h1>${esc(c.title)}</h1><p>${esc(c.text)}</p><a class="btn" href="#games">Shop now</a> <a href="#games">Explore games</a></div><img src="assets/logos/mascot.svg" alt="GG POP mascot"></header>`+sec('Trending games',by('games'))+sec('Featured software',by('software'))+sec('Popular Pop figures',by('figures'))+sec('Best sellers',[...all].sort((a,b)=>b.sold-a.sold))+sec('New arrivals',[...all].reverse())+sec('Special offers',all.filter(p=>p.discount))+`<h2>Gaming platforms</h2><p>${[['Steam','store.steampowered.com'],['Epic Games','store.epicgames.com'],['GOG','www.gog.com']].map(([n,u])=>`<a class="btn" target="_blank" rel="noopener" href="https://${u}/">${n}</a>`).join(' ')}</p><p>GG POP is not affiliated with these stores.</p><form id="news" class="box"><h2>Newsletter</h2>${field('Email','email')}<button>Subscribe</button><p role="status"></p></form>`}
else if(['games','software','figures','search','wishlist'].includes(r)){const type=['games','software','figures'].includes(r)?r:'';
h=hero({games:'Games',software:'Software',figures:'Pop figures',search:'Search',wishlist:'Wishlist'}[r]);
if(r=='wishlist')h+=grid(all.filter(p=>wish.includes(p.id)));else{const cats=[...new Set(all.filter(p=>!type||p.type==type).map(p=>p.cat))];
h+=`<div class="bar"><select id="cat"><option value="">All categories</option>${cats.map(x=>`<option ${x==cat?'selected':''}>${esc(x)}</option>`).join('')}</select><select id="sort">${[['popular','Most popular'],['low','Price: low to high'],['high','Price: high to low']].map(([v,t])=>`<option value="${v}" ${v==sort?'selected':''}>${t}</option>`).join('')}</select></div><div id="list">${list(type)}</div>`}}
else if(r=='p'){const p=all.find(p=>p.id==id);h=p?hero(esc(p.name))+`<div class="detail">${pic(p)}<div><p>${esc(p.desc)}</p><p>Category: ${esc(p.cat)}<br>${{games:'Platform',software:'Operating system',figures:'Collection'}[p.type]}: ${esc(p.type=='figures'?p.cat:p.platform)}${p.license?'<br>Licence: '+esc(p.license):''}<br>Stock: ${p.stock}</p><p><b>${money(final(p))}</b></p><button data-add="${p.id}" ${p.stock>0?'':'disabled'}>Add to cart</button> ${p.url?`<a target="_blank" rel="noopener" href="${esc(p.url)}">Visit official site</a>`:''}</div></div><h2>Related products</h2>`+grid(all.filter(x=>x.type==p.type&&x.id!=p.id).slice(0,4)):hero('Product not found')}
else if(r=='cart'){const t=sum();h=hero('Checkout')+(lines().length?`<div class="box">${lines().map(({p,n})=>`<p>${esc(p.name)} ${money(final(p)*n)} <button data-qty="${p.id}" data-d="-1">−</button> ${n} <button data-qty="${p.id}" data-d="1">+</button> <button data-qty="${p.id}" data-d="${-n}">Remove</button></p>`).join('')}<p>Subtotal ${money(t.s)} · Discount ${money(t.d)}<br><b>Total ${money(t.t)}</b></p></div><form id="code" class="box">${field('Coupon')}<button>Apply</button><p role="status">${coupon?esc(coupon.code)+' applied':''}</p></form><form id="order" class="box"><p>Demo checkout. No payment is taken.</p>${field('Name')}${field('Email','email')}${field('Address')}<button>Place demo order</button></form>`:`<div class="box"><img class="mascot" src="assets/logos/mascot.svg" alt=""><p>Your cart is empty.</p><a href="#games">Explore games</a></div>`)}
else if(r=='done')h=hero('Order confirmed')+`<p class="box">Demo order ${esc(id)} was created.</p>`;
else if(r=='login')h=form('auth','Log in',field('Email','email')+field('Password','password','minlength=6'),'Log in')+'<p class="box"><a href="#signup">Sign up</a> · <a href="#forgot">Forgot password</a></p>';
else if(r=='signup')h=form('signup','Sign up',field('Name')+field('Email','email')+field('Password','password','minlength=6'),'Create account');
else if(r=='forgot')h=form('auth','Reset password',field('Email','email'),'Send reset link');
else if(r=='verify')h=form('auth','Verify email',field('Code','text','pattern="[0-9]{6}" title="6 digits"'),'Verify');
else if(r=='support')h=form('auth','Support',field('Email','email')+field('Message'),'Send message');
else if(r=='about')h=hero('About us')+'<p class="box">A shop for people who love to play.</p>';
else h=hero('Page not found');
$('main').innerHTML=h}
let muted=DB.get('muted',false),ac;
function beep(){if(muted)return;ac??=new AudioContext;const o=ac.createOscillator(),g=ac.createGain();o.type='square';o.frequency.value=880;g.gain.value=.03;o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+.07)}
function add(id,d){const p=live().find(p=>p.id==id);cart[id]=Math.min((cart[id]||0)+d,p.stock);if(cart[id]<=0)delete cart[id];DB.set('cart',cart)}
document.addEventListener('click',e=>{const d=e.target.dataset;if(d.add){add(+d.add,1);beep()}else if(d.qty)add(+d.qty,+d.d);else if(d.wish){const i=+d.wish;wish=wish.includes(i)?wish.filter(x=>x!=i):[...wish,i];DB.set('wish',wish)}else if(e.target.id=='mute'){DB.set('muted',muted=!muted);e.target.textContent=muted?'Sound off':'Sound on';return}else return;view()});
document.addEventListener('change',e=>{if(e.target.id=='cat')cat=e.target.value;else if(e.target.id=='sort')sort=e.target.value;else return;view()});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f)),say=m=>f.querySelector('[role=status]').textContent=m;
if(f.id=='code'){const c=coupons().find(c=>c.code==v.Coupon.trim().toUpperCase()&&c.active&&c.used<c.limit&&new Date(c.expires+'T23:59')>=new Date);if(!c)return say('That code is invalid or expired.');coupon=c;view()}
else if(f.id=='order'){const all=products(),l=lines(),oid='GG'+Date.now().toString().slice(-6);l.forEach(({p,n})=>{const x=all.find(x=>x.id==p.id);x.stock-=n;x.sold+=n});DB.set('products',all);
DB.set('orders',[{id:oid,customer:v.Name,email:v.Email,date:new Date().toISOString().slice(0,10),items:l.map(x=>x.n+'× '+x.p.name).join(', '),total:sum().t,payment:'Demo',status:'Pending'},...DB.get('orders',[])]);
if(coupon)DB.set('coupons',coupons().map(c=>c.code==coupon.code?{...c,used:c.used+1}:c));cart={};coupon=null;DB.set('cart',cart);location.hash='done-'+oid}
else if(f.id=='signup'){location.hash='verify'}
else{say('Done. This is a demo, so nothing was sent or checked.');f.reset()}});
$('#search').oninput=e=>{q=e.target.value.toLowerCase();cat='';$('#hints').innerHTML=live().map(p=>`<option>${esc(p.name)}</option>`).join('');if(location.hash!='#search')location.hash='search';else view()};
addEventListener('hashchange',()=>{if(!location.hash.startsWith('#search')){q='';$('#search').value=''}cat='';view();scrollTo(0,0)});
view();
function intro(){const box=$('#intro'),cv=$('#game'),x=cv.getContext('2d'),m=new Image;m.src='assets/logos/mascot.svg';
let px=140,s=0,items=[],over=false,run=false,t=0,dir=0;
const close=()=>{DB.set('seen',true);box.remove();clearInterval(loop);removeEventListener('keydown',key)};
const start=()=>{run=true;over=false;s=0;items=[];clearTimeout(auto);$('#play').textContent='Restart'};
const key=e=>{if(['ArrowLeft','ArrowRight',' '].includes(e.key)){e.preventDefault();if(e.key==' '){if(!run||over)start()}else px=Math.max(0,Math.min(288,px+(e.key=='ArrowLeft'?-18:18)))}};
const auto=setTimeout(close,8000);
const loop=setInterval(()=>{x.clearRect(0,0,320,240);if(run&&!over){if(++t%20==0)items.push({x:Math.random()*300,y:0,bad:Math.random()<.3});px=Math.max(0,Math.min(288,px+dir*6));
items=items.filter(i=>{i.y+=4;if(i.y>195&&i.y<235&&Math.abs(i.x+8-px-16)<22){if(i.bad)over=true;else s++;return false}return i.y<240})}
items.forEach(i=>{x.fillStyle=i.bad?'#ff4d6d':'#C7F53C';x.fillRect(i.x,i.y,14,14)});x.drawImage(m,px,200,32,32);x.fillStyle='#fff';x.fillText('Score '+s+(over?'  Game over':''),8,14)},33);
addEventListener('keydown',key);$('#play').onclick=start;$('#skip').onclick=close;
for(const [id,d] of [['#left',-1],['#right',1]]){$(id).onpointerdown=()=>dir=d;$(id).onpointerup=$(id).onpointerleave=()=>dir=0}}
if(DB.get('seen')||matchMedia('(prefers-reduced-motion:reduce)').matches)$('#intro').remove();else intro();
