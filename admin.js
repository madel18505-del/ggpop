let edit=null,find='';
const orders=()=>DB.get('orders',[]);
const table=(h,rows)=>`<table><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr>${rows.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')||'<tr><td>No records yet.</td></tr>'}</table>`;
const inp=(n,v='',t='text',x='required')=>`<label>${n}<input name="${n}" type="${t}" value="${esc(v)}" ${x}></label>`;
const act=(a,id,t)=>`<button data-a="${a}" data-id="${esc(id)}">${t}</button>`;
function customers(){const m={};orders().forEach(o=>{const c=m[o.email]??={name:o.customer,email:o.email,since:o.date,n:0,spent:0};c.since=o.date;c.n++;c.spent+=o.total});return Object.values(m)}
function view(){if(!sessionStorage.getItem('gg_admin')){$('#app').innerHTML=`<form id="login" class="box"><h1>Sign in to GG POP</h1>${inp('Email','','email')}${inp('Password','','password')}<button>Sign in</button><p role="status"></p></form>`;return}
const r=location.hash.slice(1)||'overview',P=products(),O=orders(),pages=['overview','content','products','orders','customers','inventory','discounts','settings'];
let h=`<h1>${r[0].toUpperCase()+r.slice(1)}</h1>`;const match=s=>s.toLowerCase().includes(find);
if(r=='overview'){const rev=O.reduce((a,o)=>a+o.total,0),days={};O.forEach(o=>days[o.date]=(days[o.date]||0)+o.total);const max=Math.max(1,...Object.values(days));
h+=`<div class="kpi">${[['Revenue',money(rev)],['Orders',O.length],['Customers',customers().length],['Products',P.length],['Average order',money(rev/(O.length||1))]].map(([k,v])=>`<div>${k}<br><b>${v}</b></div>`).join('')}</div><h2>Revenue by day</h2><div class="chart">${Object.entries(days).reverse().map(([d,v])=>`<i style="height:${v/max*100}%" title="${d} ${money(v)}"></i>`).join('')}</div><h2>Recent orders</h2>${table(['ID','Customer','Total'],O.slice(0,5).map(o=>[o.id,esc(o.customer),money(o.total)]))}<h2>Best sellers</h2>${table(['Product','Sold'],[...P].sort((a,b)=>b.sold-a.sold).slice(0,5).map(p=>[esc(p.name),p.sold]))}<h2>Low stock</h2>${table(['Product','Stock'],P.filter(p=>p.stock<5).map(p=>[esc(p.name),p.stock]))}`}
if(r=='products'){const p=P.find(p=>p.id==edit)||{type:'games',active:true};
h+=`<form id="product" class="box">${inp('name',p.name)}<label>type<select name="type">${['games','software','figures'].map(t=>`<option ${t==p.type?'selected':''}>${t}</option>`).join('')}</select></label>${inp('cat',p.cat)}${inp('platform',p.platform)}${inp('price',p.price,'number','required min=0 step=0.01')}${inp('discount',p.discount||0,'number','min=0 max=100')}${inp('stock',p.stock??10,'number','required min=0')}${inp('desc',p.desc,'text','')}${inp('img',p.img,'text','')}<label>Upload image (small)<input type="file" id="file" accept="image/*"></label><label><input name="active" type="checkbox" ${p.active?'checked':''}> Visible</label><label><input name="featured" type="checkbox" ${p.featured?'checked':''}> Featured</label><button>Save product</button></form>`+table(['Name','Category','Price','Stock',''],P.filter(p=>match(p.name)).map(p=>[esc(p.name),esc(p.cat),money(p.price),p.stock,act('edit',p.id,'Edit')+' '+act('del',p.id,'Delete')]))}
if(r=='orders')h+=table(['ID / date','Customer','Products','Total','Payment','Status',''],O.filter(o=>match(o.id+o.customer+o.status)).map(o=>[o.id+'<br>'+o.date,esc(o.customer)+'<br>'+esc(o.email),esc(o.items),money(o.total),o.payment,`<select data-order="${o.id}">${['Pending','Shipped','Completed','Cancelled'].map(s=>`<option ${s==o.status?'selected':''}>${s}</option>`).join('')}</select>`,act('delorder',o.id,'Delete')]));
if(r=='customers')h+=table(['Name','Email','First order','Orders','Spent','Status'],customers().filter(c=>match(c.name+c.email)).map(c=>[esc(c.name),esc(c.email),c.since,c.n,money(c.spent),'Active']));
if(r=='inventory')h+=table(['SKU','Product','Stock','Availability'],P.filter(p=>match(p.name)).map(p=>['GG-'+p.id,esc(p.name),`<input type="number" min="0" value="${p.stock}" data-stock="${p.id}">`,p.stock<1?'Out of stock':p.stock<5?'Low stock':'In stock']));
if(r=='discounts')h+=`<form id="coupon" class="box">${inp('name')}${inp('code')}${inp('pct','','number','required min=1 max=100')}${inp('expires','','date')}${inp('limit',100,'number','required min=1')}<button>Create coupon</button></form>`+table(['Code','Off','Expires','Used','Active',''],coupons().map(c=>[esc(c.code),c.pct+'%',c.expires,c.used+'/'+c.limit,act('toggle',c.code,c.active?'On':'Off'),act('delcoupon',c.code,'Delete')]));
if(r=='content'){const c=content();h+=`<form id="content" class="box">${inp('title',c.title)}${inp('text',c.text)}${inp('banner',c.banner)}<button>Save content</button></form><p>Choose featured products under Products.</p>`}
if(r=='settings')h+=act('reset','all','Reset demo data');
if(!pages.includes(r))h='<h1>404</h1><p>Page not found. <a href="#overview">Back to overview</a></p>';
$('#app').innerHTML=`<aside>${pages.map(p=>`<a href="#${p}">${p[0].toUpperCase()+p.slice(1)}</a>`).join('')}${act('logout','x','Log out')}</aside><section>${['products','orders','customers','inventory'].includes(r)?`<input id="find" placeholder="Search, then press Enter" value="${esc(find)}">`:''}${h}</section>`}
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=Object.fromEntries(new FormData(f));
if(f.id=='login'){if(v.Email!='admin@ggpop.demo'||v.Password!='ggpop123')return f.querySelector('p').textContent='Wrong email or password.';sessionStorage.setItem('gg_admin','1')}
if(f.id=='product'){const P=products(),d={...v,price:+v.price,discount:+v.discount,stock:+v.stock,active:!!v.active,featured:!!v.featured},i=P.findIndex(p=>p.id==edit);if(i>=0)P[i]={...P[i],...d};else P.push({id:Date.now(),rating:'5.0',sold:0,...d});DB.set('products',P);edit=null}
if(f.id=='coupon')DB.set('coupons',[...coupons().filter(c=>c.code!=v.code.toUpperCase()),{...v,code:v.code.trim().toUpperCase(),pct:+v.pct,limit:+v.limit,used:0,active:true}]);
if(f.id=='content')DB.set('content',v);view()});
document.addEventListener('click',e=>{const {a,id}=e.target.dataset;if(!a)return;
if(a=='logout')sessionStorage.removeItem('gg_admin');
if(a=='edit'){edit=id;scrollTo(0,0)}
if(['del','delorder','delcoupon','reset'].includes(a)&&!confirm('Are you sure?'))return;
if(a=='del')DB.set('products',products().filter(p=>p.id!=id));
if(a=='delorder')DB.set('orders',orders().filter(o=>o.id!=id));
if(a=='delcoupon')DB.set('coupons',coupons().filter(c=>c.code!=id));
if(a=='toggle')DB.set('coupons',coupons().map(c=>c.code==id?{...c,active:!c.active}:c));
if(a=='reset')['products','orders','coupons','content','cart','wish','seen'].forEach(k=>localStorage.removeItem('gg_'+k));view()});
document.addEventListener('change',e=>{const t=e.target,d=t.dataset;
if(t.id=='file'&&t.files[0]){const r=new FileReader;r.onload=()=>t.form.img.value=r.result;r.readAsDataURL(t.files[0]);return}
if(d.order)DB.set('orders',orders().map(o=>o.id==d.order?{...o,status:t.value}:o));
else if(d.stock)DB.set('products',products().map(p=>p.id==d.stock?{...p,stock:+t.value}:p));
else if(t.id=='find')find=t.value.toLowerCase();else return;view()});
addEventListener('hashchange',()=>{find='';edit=null;view()});view();
