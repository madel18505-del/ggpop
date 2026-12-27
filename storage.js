const DB={get:(k,d)=>{try{return JSON.parse(localStorage.getItem('gg_'+k))??d}catch{return d}},set:(k,v)=>{try{localStorage.setItem('gg_'+k,JSON.stringify(v))}catch{alert('Browser storage is full or blocked. Use a smaller image.')}}};
const products=()=>DB.get('products',SEED);
const content=()=>DB.get('content',{title:'Get the good games.',text:'Games, creative software and collectibles in one place.',banner:'Demo store. No real payments. Try code GG10'});
const coupons=()=>DB.get('coupons',[{code:'GG10',pct:10,expires:'2027-12-31',limit:100,used:0,active:true}]);
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
const money=n=>'$'+(+n).toFixed(2);
const final=p=>p.price*(1-p.discount/100);
const pic=p=>`<div class="pic ${p.type}"><span>${esc(p.name)}</span>${p.img?`<img src="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy" onerror="this.remove()">`:''}</div>`;
