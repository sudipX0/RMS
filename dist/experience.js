"use strict";
/* Guest experience v13 — browser-local demonstration only. */
const welcomeOffer={id:'online-welcome',title:'A little extra at your table',description:'Enjoy 10% off your food subtotal when ordering from your table with code KATHMANDU10.',image:A('momo'),old:0,price:0,discount:'10% OFF',start:future(-2),end:future(30),terms:'Illustrative dine-in offer. Applies to the food subtotal only. One code per order; availability and final terms require client approval.',cta:'Order at your table',published:true,code:'KATHMANDU10',percent:10};
const tableNumbers=Array.from({length:12},(_,i)=>String(i+1).padStart(2,'0'));
/* Floor plan: one illustrative dining room shared by guests and staff. */
const tableZones=[
 {name:'Window seating',tables:[['01',2],['02',2],['03',4],['04',4]]},
 {name:'Main dining',tables:[['05',4],['06',4],['07',6],['08',4]]},
 {name:'Group seating',tables:[['09',4],['10',6],['11',6],['12',4]]}
];
const tableLayout=tableZones.flatMap(zone=>zone.tables.map(([number,seats])=>({number,seats,zone:zone.name})));
const seatingRecord=t=>tableLayout.find(x=>x.number===t);
function initialTables(){return Object.fromEntries(tableLayout.map(t=>[t.number,{status:['03','07','09','11'].includes(t.number)?'Occupied':'Available'}]))}
function getTableStatus(t){return db.tables?.[t]?.status==='Occupied'?'Occupied':'Available'}
function tableStats(){const occupied=tableNumbers.filter(t=>getTableStatus(t)==='Occupied').length;return {available:tableNumbers.length-occupied,occupied,seats:tableLayout.reduce((sum,t)=>sum+t.seats,0)}}

const sampleTestimonials=[
{id:'t1',quote:'The kind of meal that brings everyone back to the table. We would come for the momos and stay for the warmth.',name:'Family dining',context:'Sample guest testimonial',published:true},
{id:'t2',quote:'A little taste of home, from the first spoonful of dal to the last sip of tea. A lovely setting for catching up with friends.',name:'Dinner with friends',context:'Sample guest testimonial',published:true},
{id:'t3',quote:'We wanted our celebration to feel relaxed and personal. The shared plates and warm atmosphere made it feel special.',name:'Celebration gathering',context:'Sample guest testimonial',published:true}
];
function initExperienceData(){
 if(!defaults.orders)defaults.orders=[
 {id:'KT-O-DEMO01',table:'07',items:[{name:'Chicken Momo',price:400,quantity:2,note:'',image:A('momo')}],subtotal:800,discount:0,total:800,promo:'',status:'Preparing',received:new Date(Date.now()-35*60000).toISOString(),staffNote:'Illustrative order'},
 {id:'KT-O-DEMO02',table:'03',items:[{name:'Traditional Dal Bhat',price:450,quantity:2,note:'',image:A('thali')},{name:'Kathmandu Citrus Cooler',price:280,quantity:1,note:'',image:A('drink')}],subtotal:1180,discount:118,total:1062,promo:'KATHMANDU10',status:'New',received:new Date(Date.now()-10*60000).toISOString(),staffNote:'Illustrative order'},
 {id:'KT-O-DEMO03',table:'11',items:[{name:'Chicken Sekuwa',price:520,quantity:1,note:'',image:A('sekuwa')},{name:'Vegetable Thukpa',price:450,quantity:1,note:'',image:A('thukpa')}],subtotal:970,discount:0,total:970,promo:'',status:'Served',received:new Date(Date.now()-24*3600000).toISOString(),staffNote:'Illustrative order'}
 ];
 if(!defaults.tables)defaults.tables=initialTables();
 if(!defaults.testimonials)defaults.testimonials=structuredClone(sampleTestimonials);
 if(!defaults.offers.some(o=>o.id==='online-welcome'))defaults.offers.unshift(structuredClone(welcomeOffer));
 defaults.settings.popupFrequency='Once per session';
 if(!db.experienceVersion){db.experienceVersion=3;if(db.settings.popupFrequency==='On request')db.settings.popupFrequency='Once per session';if(!db.offers.some(o=>o.id==='online-welcome'))db.offers.unshift(structuredClone(welcomeOffer));}
 db.orders ||= structuredClone(defaults.orders).sort((a,b)=>b.received.localeCompare(a.received));db.testimonials ||= structuredClone(sampleTestimonials);
 if(db.experienceVersion<4){
  db.orders.forEach((o,i)=>{o.table ||= ({'KT-O-DEMO01':'07','KT-O-DEMO02':'03','KT-O-DEMO03':'11'})[o.id]||tableNumbers[i%tableNumbers.length];o.total=Number(o.subtotal||0)-Number(o.discount||0);if(o.status==='Completed')o.status='Served';for(const k of ['name','email','phone','fulfillment','address','payment','fee'])delete o[k]});
  const oldOffer=db.offers.find(o=>o.id==='online-welcome');if(oldOffer&&oldOffer.title==='Take a taste of Kathmandu home')Object.assign(oldOffer,{title:welcomeOffer.title,description:welcomeOffer.description,terms:welcomeOffer.terms,cta:welcomeOffer.cta});
  delete db.settings.deliveryFee;db.experienceVersion=4;
 }
 if(!db.tables){db.tables=structuredClone(defaults.tables);db.orders.filter(o=>['New','Accepted','Preparing','Ready'].includes(o.status)&&tableNumbers.includes(o.table)).forEach(o=>{db.tables[o.table].status='Occupied'})}

}
initExperienceData();save();
let cart=[];try{cart=JSON.parse(localStorage.getItem('kt-cart-v3')||'[]');if(!Array.isArray(cart))cart=[]}catch{}
let diningTable='',tableNote='',promoCode='',testimonialIndex=0,toastOrderTimer,offerTimer,orderSearch='',orderFilter='All',lastOrderRef='';try{lastOrderRef=sessionStorage.getItem('kt-last-order')||'';diningTable=sessionStorage.getItem('kt-dining-table')||'';if(!tableNumbers.includes(diningTable))diningTable=''}catch{}
const guestOrderKey='kt-guest-order-refs-v1';
function readGuestOrderRefs(){try{const refs=JSON.parse(localStorage.getItem(guestOrderKey)||'[]');return Array.isArray(refs)?refs.filter(x=>typeof x==='string'):[]}catch{return []}}
let guestOrderRefs=readGuestOrderRefs();
function rememberGuestOrder(ref){guestOrderRefs=[...new Set([ref,...readGuestOrderRefs(),...guestOrderRefs])];try{localStorage.setItem(guestOrderKey,JSON.stringify(guestOrderRefs))}catch{}}
if(lastOrderRef&&db.orders.some(o=>o.id===lastOrderRef))rememberGuestOrder(lastOrderRef);
function clearGuestOrderHistory(){guestOrderRefs=[];try{localStorage.removeItem(guestOrderKey)}catch{}}
const orderIsActive=o=>!['Served','Cancelled'].includes(o.status);
const ownOrders=()=>db.orders.filter(o=>guestOrderRefs.includes(o.id)).sort((a,b)=>String(b.received).localeCompare(String(a.received)));
const activeGuestCount=()=>ownOrders().filter(orderIsActive).length;
let orderDrawerTab='cart',expandedOrderRef='',lookupOrderRef='',orderJustSent='';
const orderEntryCount=()=>cartCount()||activeGuestCount();
function orderEntryLabel(){const count=cartCount(),active=activeGuestCount();return 'Your order'+(count||active?', '+count+' '+(count===1?'item':'items')+' in cart, '+active+' active '+(active===1?'order':'orders'):'')}
function updateOrderEntry(){document.querySelectorAll('.cart-count,.bag-inline').forEach(el=>{el.textContent=orderEntryCount();el.hidden=!orderEntryCount()});document.querySelectorAll('.cart-nav').forEach(el=>{el.setAttribute('aria-label',orderEntryLabel());el.setAttribute('title',orderEntryLabel())})}
const orderTableLabel=o=>tableNumbers.includes(o.table)?'Table '+o.table:'Table not assigned';
const saveCart=()=>{try{localStorage.setItem('kt-cart-v3',JSON.stringify(cart))}catch{}};
const currentCart=()=>cart.map(item=>({item,menu:liveMenu().find(m=>m.id===item.id&&m.available)})).filter(x=>x.menu&&Number(x.item.qty)>0);
const cartCount=()=>currentCart().reduce((n,x)=>n+x.item.qty,0);
const promo=()=>activeOffers().find(o=>o.code&&o.code.toUpperCase()===promoCode.toUpperCase());
const onlineOffer=()=>activeOffers().find(o=>o.code);
const totals=()=>{let subtotal=currentCart().reduce((n,{item,menu})=>n+item.qty*menu.price,0),discount=promo()?Math.round(subtotal*(Number(promo().percent)||0)/100):0;return{subtotal,discount,total:subtotal-discount}};
// Suggested pairings are editorial rules, not fabricated purchase statistics.
const categoryPairings={
 c1:['c5','c3','c6','c2','c4'],c2:['c5','c3','c1','c6','c4'],
 c3:['c5','c1','c4','c2','c6'],c4:['c5','c3','c6','c1','c2'],
 c5:['c2','c3','c1','c4','c6'],c6:['c5','c2','c1','c3','c4']
};
const dishPairings={
 m1:['m7','m4','m2','m6'],m2:['m7','m4','m6','m1'],m3:['m7','m1','m4','m2'],
 m4:['m7','m2','m6','m1'],m5:['m7','m6','m1'],m6:['m7','m1','m5'],
 m7:['m2','m4','m1','m5'],m8:['m7','m2','m1']
};
function suggestedAddons(anchorId='',order=null,limit=3){
 const menu=liveMenu(),draft=currentCart().map(({menu:m})=>m);
 const ownOrder=order||db.orders.find(o=>o.id===lastOrderRef&&o.table===diningTable&&!['Cancelled','Served'].includes(o.status));
 const previous=(ownOrder?.items||[]).map(x=>menu.find(m=>m.name===x.name)).filter(Boolean);
 const context=[...draft,...previous],orderedIds=new Set(context.map(m=>m.id)),orderedNames=new Set((ownOrder?.items||[]).map(m=>m.name));
 if(!context.length)return [];
 const anchor=menu.find(m=>m.id===anchorId)||context[context.length-1];
 const mains=context.filter(m=>!['c5','c6'].includes(m.category)),isPlant=m=>/^(vegetarian|vegan)$/i.test(m.diet||'');
 // Keep explicitly plant-based meals paired with other plant-based food;
 // beverages still appear, with their actual published dietary labels.
 const plantOnly=mains.length>0&&mains.every(isPlant),veganOnly=plantOnly&&mains.every(m=>/^vegan$/i.test(m.diet||''));
 const hasDrink=context.some(m=>m.category==='c5'),hasDessert=context.some(m=>m.category==='c6');
 const byId=dishPairings[anchor?.id]||[],byCategory=categoryPairings[anchor?.category]||['c5','c3','c6','c1','c2','c4'];
 const rank=m=>{
  let score=0,idx=byId.indexOf(m.id),ci=byCategory.indexOf(m.category);
  if(idx>=0)score+=100-idx*12;
  if(ci>=0)score+=42-ci*6;
  if(m.category==='c5'&&!hasDrink)score+=65;
  if(m.category==='c6'&&!hasDessert)score+=22;
  if(m.category===anchor?.category)score-=35;
  return score;
 };
 const candidates=menu.filter(m=>m.available&&!orderedIds.has(m.id)&&!orderedNames.has(m.name)&&(!plantOnly||m.category==='c5'||(veganOnly?/^vegan$/i.test(m.diet||''):isPlant(m)))).sort((a,b)=>rank(b)-rank(a)||a.price-b.price);
 // One suggestion per category first for a useful variety of pairings.
 const chosen=[],categories=new Set();
 for(const m of candidates){if(categories.has(m.category))continue;chosen.push(m);categories.add(m.category);if(chosen.length===limit)return chosen}
 return [...chosen,...candidates.filter(m=>!chosen.includes(m))].slice(0,limit);
}
function pairingLabel(m){
 return ({c5:'A refreshing drink',c6:'Something sweet',c3:'A plate to share',c2:'A plate to share',c1:'A Nepali favourite',c4:'Something hearty'})[m.category]||categoryName(m.category);
}
function suggestionRow(m,context){
 return '<article class="addon-row"><img src="'+imgURL(m.image)+'" alt=""><div class="addon-copy"><strong>'+esc(m.name)+'</strong><span>'+esc(pairingLabel(m))+'</span><b>'+money(m.price)+'</b></div><button type="button" class="addon-add" data-addon-id="'+esc(m.id)+'" aria-label="Add '+esc(m.name)+(context==='track'?' to a new order':' to your order')+'" onclick="addSuggestion(\''+m.id+'\',\''+context+'\')">'+icon('Plus')+'<span>Add</span></button></article>';
}
function recommendationSection(context='cart',order=null,limit=3){
 if(context==='track'&&(!orderIsActive(order)||(order.table||'')!==diningTable))return '';
 const recs=suggestedAddons('',order,limit);if(!recs.length)return '';
 const title=context==='track'?'A little something extra?':'Complete your meal';
 const sub=context==='track'?'Add to a separate dine-in order.':'A few things that pair well with your selection.';
 return '<section class="addon-section addon-'+context+'" aria-label="'+title+'"><div class="addon-heading"><div><h3>'+title+'</h3><p>'+sub+'</p></div>'+icon('UtensilsCrossed')+'</div><div class="addon-list">'+recs.map(m=>suggestionRow(m,context)).join('')+'</div></section>';
}
function addSuggestion(mid,context){
 const existing=currentCart().some(x=>x.menu.id===mid);
 if(existing){toast('That dish is already in your draft order.');return}
 if(!addFood(mid,1,'','suggestion'))return;
 if(context==='track')setOrderDrawerTab('cart');
 else if(context==='cart'){$('#cart-content .addon-add')?.focus({preventScroll:true});}
 else if(context==='checkout'){$('#checkout-summary .addon-add')?.focus({preventScroll:true});}
}
const imageEager=(s,alt,cl='')=>'<img class="'+cl+'" src="'+imgURL(s)+'" alt="'+esc(alt)+'" fetchpriority="high">';
const heroBanner=()=>db.pages.home.banner===defaults.pages.home.banner?A('cinematic-family'):db.pages.home.banner;
function guestHeader3(){
 const links=[['menu','Menu & order'],['offers','Offers'],['about','Our story'],['ambience','Ambience']];
 const navLink=([r,l])=>'<a href="#'+r+'" class="'+(route===r?'active':'')+'" '+(route===r?'aria-current="page"':'')+'>'+l+'</a>';
 const eventActive=['catering','parties'].includes(route);
 return '<header class="header header-v3 floating-header"><div class="wrap header-row">'+brand()+'<nav class="nav guest-nav" id="primary-nav" aria-label="Primary navigation">'+links.map(navLink).join('')+'<details class="nav-disclosure '+(eventActive?'active':'')+'"><summary>Events &amp; catering '+icon('ChevronDown')+'</summary><div class="nav-disclosure-panel">'+navLink(['catering','Catering'])+navLink(['parties','Private events'])+'</div></details>'+navLink(['contact','Visit us'])+'<a class="mobile-reservation" href="#reserve">Book a table</a></nav><div class="header-actions">'+btn('Book a table','reserve','reservation-nav')+'<button class="cart-nav" type="button" aria-label="'+esc(orderEntryLabel())+'" title="'+esc(orderEntryLabel())+'" onclick="openCart()">'+icon('ShoppingBag')+'<span class="cart-count" id="cart-count" '+(!orderEntryCount()?'hidden':'')+'>'+orderEntryCount()+'</span></button><button type="button" class="mobile-toggle icon-button" aria-label="Open navigation" aria-controls="primary-nav" aria-expanded="false" onclick="toggleMobileNav(this)">'+icon('Menu')+'</button></div></div></header>'
}
function closeGuestNavigation(focus=false){
 const nav=document.querySelector('.guest-nav'),toggle=document.querySelector('.floating-header .mobile-toggle'),details=nav?.querySelector('.nav-disclosure');
 if(details?.open)details.open=false;
 if(nav?.classList.contains('open')&&toggle){toggleMobileNav(toggle);if(focus)toggle.focus()}
}
document.addEventListener('click',event=>{
 const nav=document.querySelector('.guest-nav');if(!nav)return;
 const details=nav.querySelector('.nav-disclosure');
 if(details?.open&&!details.contains(event.target))details.open=false;
 if(event.target.closest('.guest-nav a')||!event.target.closest('.floating-header'))closeGuestNavigation();
});
document.addEventListener('keydown',event=>{
 if(event.key!=='Escape')return;
 const details=document.querySelector('.guest-nav .nav-disclosure');
 if(details?.open){details.open=false;details.querySelector('summary')?.focus();return}
 closeGuestNavigation(true);
});
function footer3(){
 const s=db.settings;
 const socials=[['Facebook',s.facebook,'Facebook'],['Instagram',s.instagram,'Instagram'],['WhatsApp',s.whatsapp,'WhatsApp']];
 return '<footer class="footer footer-v3 footer-refined"><div class="wrap"><div class="footer-main"><div class="footer-brand">'+brand()+'<p>Nepali cuisine, warm hospitality and the joy of a shared meal.</p>'+'<div class="footer-social" aria-label="Social media">'+socials.map(([label,url,glyph])=>/^https?:\/\//i.test(url||'')?'<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer" aria-label="'+label+'" title="'+label+'">'+icon(glyph)+'</a>':'<button type="button" aria-label="'+label+'" title="'+label+'" onclick="socialPreview(\''+label+'\')">'+icon(glyph)+'</button>').join('')+'</div>'+'</div><div class="footer-col"><h4>Explore</h4><a href="#menu">Menu &amp; table ordering</a><a href="#offers">Special offers</a><a href="#about">Our story</a><a href="#ambience">Ambience &amp; gallery</a></div><div class="footer-col"><h4>Gather</h4><a href="#reserve">Reservations</a><a href="#catering">Catering</a><a href="#parties">Private events</a><button type="button" class="footer-order-link" onclick="openCart()">Your order</button></div><div class="footer-col footer-visit"><h4>Visit us</h4><address>'+esc(s.address)+'</address><span>'+esc(s.hours)+'</span>'+(s.phone&&!s.phone.includes('confirmed')?'<a href="tel:'+esc(s.phone.replace(/\s/g,''))+'">'+esc(s.phone)+'</a>':'')+(s.email&&!s.email.includes('confirmed')?'<a href="mailto:'+esc(s.email)+'">'+esc(s.email)+'</a>':'')+'<a class="footer-directions" href="#contact">Contact &amp; directions</a></div></div>'+(s.newsletter?'<div class="footer-subscribe"><div><h4>Stay in touch</h4><p>Seasonal menus and special offers.</p></div><form class="newsletter" onsubmit="newsletter(event)"><input type="email" name="email" aria-label="Email address" required placeholder="Your email address"><button class="btn light" type="submit">Subscribe</button></form></div>':'')+'<div class="footer-bottom"><span>© '+new Date().getFullYear()+' The Kathmandu Restaurant &amp; Bar</span><div><button class="text-btn" onclick="privacy()">Privacy</button><a href="#admin">Staff CMS</a><span>Client review prototype</span></div></div></div></footer>'
}
function socialPreview(label){modal('<div class="success social-preview"><div class="check">'+icon(label)+'</div><h2>'+esc(label)+'</h2><p>The restaurant’s official '+esc(label)+' link will be available once confirmed by the team.</p>'+action('Continue exploring','closeModal()')+'</div>')}
function food(m){let q=currentCart().find(x=>x.item.id===m.id&&!x.item.note)?.item.qty||0;return '<article class="food-card order-food"><button class="food-media" type="button" aria-label="View '+esc(m.name)+' details" onclick="foodDetail(\''+m.id+'\')">'+photo(m.image,m.name)+(m.available?'':'<span class="food-tag unavailable">Unavailable</span>')+'</button><div class="food-body"><div class="food-kicker"><span>'+esc(categoryName(m.category))+'</span>'+(m.diet?'<span class="diet-label">'+icon('Leaf')+esc(m.diet)+'</span>':'')+'</div><div class="food-title"><h3>'+esc(m.name)+'</h3></div><p>'+esc(m.description)+'</p><div class="food-order-row"><span class="price">'+money(m.price)+'</span>'+(m.available?(q?'<div class="mini-qty" data-food-qty="'+esc(m.id)+'"><button aria-label="Remove one '+esc(m.name)+'" onclick="changeSimple(\''+m.id+'\',-1)">'+icon('Minus')+'</button><span>'+q+'</span><button aria-label="'+'Add one '+esc(m.name)+'" onclick="addFood(\''+m.id+'\')">'+icon('Plus')+'</button></div>':'<button class="add-food" aria-label="'+('Add '+esc(m.name)+' to order')+'" onclick="addFood(\''+m.id+'\')">'+icon('Plus')+'<span>'+'Add'+'</span></button>'):'<button disabled class="add-food">Unavailable</button>')+'</div></div></article>'}
function offer(o){let status=offerStatus(o);return '<article class="offer-card offer-v3"><div class="offer-image">'+photo(o.image,o.title)+'<span class="discount">'+esc(status==='Active'?o.discount:status)+'</span></div><div class="offer-info"><div class="offer-date">'+icon('CalendarDays')+' Until '+esc(dateLabel(o.end))+'</div><h3>'+esc(o.title)+'</h3><p>'+esc(o.description)+'</p>'+(o.code?'<div class="offer-code">'+icon('Tag')+' <span>'+esc(o.code)+'</span></div>':'<div class="offer-price"><span class="price">'+money(o.price)+'</span><del>'+money(o.old)+'</del></div>')+action(o.code?'Get offer':'View offer',"offerDetail('"+o.id+"')",'ghost small')+'</div></article>'}
function promoBand(){let o=onlineOffer()||activeOffers()[0];if(!o)return '';return '<section class="promo-band" aria-label="Featured dining offer"><div class="wrap promo-inner"><div class="promo-emblem">'+icon('TicketPercent')+'</div><div class="promo-message"><strong>'+esc(o.code?o.discount+' on your table order':o.title+' · '+o.discount)+'</strong><span>'+esc(o.code?'Use code '+o.code:'Until '+dateLabel(o.end))+'</span></div><button class="promo-action" onclick="drawer()">View offers</button></div></section>'}
function sectionHeading(title,desc='',extra=''){return '<div class="section-head section-head-refined"><div><h2>'+esc(title)+'</h2>'+(desc?'<p>'+esc(desc)+'</p>':'')+'</div>'+extra+'</div>'}
function testimonialsHTML(){let list=db.testimonials.filter(x=>x.published);if(!list.length)return '';let x=list[testimonialIndex%list.length];return '<div class="testimonial-content" id="testimonial-content"><div class="testimonial-main"><blockquote>“'+esc(x.quote)+'”</blockquote><div class="testimonial-author"><strong>'+esc(x.name)+'</strong><span>'+esc(x.context)+'</span></div></div><div class="testimonial-controls"><button class="review-nav" aria-label="Previous testimonial" onclick="moveReview(-1)">'+icon('ChevronLeft')+'</button><div class="review-dots">'+list.map((_,i)=>'<button aria-label="Show testimonial '+(i+1)+'" aria-pressed="'+(i===testimonialIndex%list.length)+'" class="'+(i===testimonialIndex%list.length?'active':'')+'" onclick="setReview('+i+')"></button>').join('')+'</div><button class="review-nav" aria-label="Next testimonial" onclick="moveReview(1)">'+icon('ChevronRight')+'</button></div></div>'}
function setReview(i){testimonialIndex=i;let node=$('#testimonial-content');if(node){let label=document.activeElement?.getAttribute('aria-label');node.outerHTML=testimonialsHTML();if(label){[...document.querySelectorAll('#testimonial-content button')].find(b=>b.getAttribute('aria-label')===label)?.focus({preventScroll:true})}}}
function moveReview(d){let n=db.testimonials.filter(x=>x.published).length;if(n)setReview((testimonialIndex+d+n)%n)}
function faq(){return '<section class="section faq-guest"><div class="wrap faq-grid"><div>'+'<h2>Before you visit</h2><p>Answers to a few common questions.</p>'+'</div><div class="faq-items">'+[
['How do I order from my table?','While dining with us, select your table number, browse the digital menu, add your dishes and send your order to the kitchen. You can follow its progress and order more dishes without waiting to place another order.'],
['Do I need a reservation?','You can send a preferred date, time and number of guests using our reservation form. It is a request, not a confirmed reservation, until the restaurant team responds.'],
['Can you accommodate dietary needs?','Use the dietary labels on the menu as a guide and tell the team about any dietary requirements or allergies in your request. Final ingredients and preparation details need confirmation.'],
['Can I organise a private event or catering?','Explore catering and event concepts, then request a proposal with your date, guest count and preferences. The team can discuss suitable arrangements.']
].map(([q,a])=>'<details><summary>'+q+icon('ChevronDown')+'</summary><p>'+a+'</p></details>').join('')+'</div></div></section>'}
function home(){
 let p=db.pages.home,homeTitle=p.title===defaults.pages.home.title?'Come hungry.<br>Leave with<br> <em class="hero-inkline">a story.</em>':esc(p.title);
 let features=liveMenu().filter(m=>m.featured).slice(0,4);if(!features.length)features=liveMenu().slice(0,4);
 let otherOffers=activeOffers().filter(o=>!o.code).slice(0,2),g=db.gallery.filter(g=>g.published).slice(0,3);
 const defaultHero=p.banner===defaults.pages.home.banner;
 const slides=[
  {src:heroBanner(),mobile:defaultHero?A('family-hero'):'',alt:'A Nepali family sharing a meal in a warmly lit restaurant'},
  {src:A('signature-feast'),alt:'A beautifully presented selection of Nepali momos and signature dishes'},
  {src:A('hero'),alt:'An inviting restaurant dining room with warm pendant lights'}
 ].filter((slide,i,all)=>all.findIndex(x=>x.src===slide.src)===i);
 const heroPhoto=slides.map((slide,i)=>'<div class="hero-slide '+(i===0?'active':'')+'" aria-hidden="'+(i!==0)+'"><picture>'+(slide.mobile?'<source media="(max-width: 740px)" srcset="'+imgURL(slide.mobile)+'">':'')+(i===0?imageEager(slide.src,slide.alt):'<img src="'+imgURL(slide.src)+'" alt="'+esc(slide.alt)+'" loading="eager" decoding="async" fetchpriority="low">')+'</picture></div>').join('');
 const heroControls=slides.length>1?'<div class="hero-carousel-controls" aria-label="Hero slideshow"><div class="hero-carousel-dots">'+slides.map((slide,i)=>'<button type="button" aria-label="Show image '+(i+1)+': '+esc(slide.alt)+'" aria-pressed="'+(i===0)+'" data-hero-slide="'+i+'" onclick="selectHeroSlide('+i+',true)"><span></span></button>').join('')+'</div><button type="button" class="hero-playback" aria-label="Pause slideshow" onclick="toggleHeroPlayback()">'+icon('Pause')+'</button></div>':'';
 const experiences=[['ambience','Our dining room','Warm spaces for everyday moments.',db.pages.ambience.banner],['catering','Catering','Nepali cooking for your special occasions.',db.pages.catering.banner===defaults.pages.catering.banner?A('catering-cover'):db.pages.catering.banner],['parties','Private events','Make room for your favourite people.',db.pages.parties.banner===defaults.pages.parties.banner?A('party-cover'):db.pages.parties.banner]];
 return '<section class="cinematic-hero"><div class="cinematic-image">'+heroPhoto+'</div><div class="hero-shade"></div><div class="wrap cinematic-wrap"><div class="cinematic-copy"><h1>'+homeTitle+'</h1><p>'+esc(p.description===defaults.pages.home.description?'Authentic Nepali food, made for sharing.':p.description)+'</p><div class="hero-actions">'+btn('Explore the menu','menu','hero-primary')+'</div></div></div>'+heroControls+'</section>'+promoBand()+
 '<section class="section featured-section featured-v3"><div class="wrap">'+sectionHeading('From our kitchen','Discover our signature dishes.',btn('View full menu','menu','ghost'))+'<div class="grid four featured-grid">'+(features.length?features.map(food).join(''):'<div class="empty full">Our menu is being updated.</div>')+'</div></div></section>'+
 '<section id="our-story" class="story-v3"><div class="story-image">'+photo(A('hospitality'),'A server welcoming guests with a shared plate of momos')+'</div><div class="story-v3-copy"><div><h2>A little taste<br>of <em>home.</em></h2><p>'+esc(db.pages.about.description)+'</p><p>From familiar family favourites to new flavours, there’s always room for one more at our table.</p>'+btn('Our story','about','story-button')+'</div></div></section>'+
 (otherOffers.length?'<section class="section offers-v3"><div class="wrap">'+sectionHeading('Dining offers','',btn('All offers','offers','ghost'))+'<div class="grid two">'+otherOffers.map(offer).join('')+'</div></div></section>':'')+
 '<section class="section experience-v3"><div class="wrap">'+sectionHeading('Gather at The Kathmandu','')+'<div class="experience-grid">'+experiences.map(([r,title,desc,src])=>'<a class="experience-tile experience-card" aria-label="Explore '+esc(title)+'" href="#'+r+'">'+photo(src,'')+'<div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p><span class="experience-card-link">Explore</span></div></a>').join('')+'</div></div></section>'+
 (db.testimonials.some(x=>x.published)?'<section class="section testimonials-v3"><div class="wrap testimonial-grid"><div class="testimonial-intro"><h2>Around the table.</h2><span class="sample-label">Sample guest testimonials for client review.</span></div>'+testimonialsHTML()+'</div></section>':'')+
 (g.length?'<section class="section gallery-section gallery-v3"><div class="wrap">'+sectionHeading('Inside The Kathmandu','',btn('View gallery','ambience','ghost'))+'<div class="gallery-preview">'+g.map(x=>'<button aria-label="View '+esc(x.title)+'" onclick="galleryDetail(\''+x.id+'\')">'+photo(x.image,x.title)+'<span>'+esc(x.title)+'</span></button>').join('')+'</div></div></section>':'')+faq()
}
/* A decorative printed-menu preview uses the same published dishes and prices
   as the digital menu so that changes made in the CMS are reflected here. */
function printedMenuPreview(p){
 const dishes=liveMenu().filter(m=>m.available).sort((a,b)=>Number(!!b.featured)-Number(!!a.featured)).slice(0,7);
 const cover=p.banner===defaults.pages.menu.banner?A('menu-cover'):p.banner;
 const entries=dishes.map(m=>'<div class="printed-menu-row"><span>'+esc(m.name)+'</span><span>'+esc(money(m.price))+'</span></div>').join('');
 return '<div class="menu-preview-stage" aria-hidden="true"><div class="menu-preview-stack"><div class="printed-menu-back"><div class="printed-cover-mark">The Kathmandu</div><div class="printed-cover-rule"></div></div><div class="printed-menu-paper"><div class="printed-paper-border"></div><header class="printed-menu-brand"><span class="printed-brand-title">The Kathmandu</span><span class="printed-brand-subtitle">Restaurant &amp; Bar</span></header><div class="printed-menu-title">Menu</div><div class="printed-menu-rule"></div><div class="printed-menu-detail"><div class="printed-menu-list"><div class="printed-menu-category">From our kitchen</div>'+entries+'</div><div class="printed-menu-visual">'+photo(cover,'')+'</div></div></div></div></div>';
}
function menuPage(){let p=db.pages.menu;return '<section class="menu-intro"><div class="wrap menu-intro-grid"><div><div class="breadcrumb"><a href="#home">Home</a><span>/</span><span>Menu &amp; order</span></div>'+'<h1>'+esc(p.title)+'</h1><p>'+esc(p.description)+'</p><div class="order-availability"><span>'+icon('UtensilsCrossed')+' Dine-in table ordering</span></div></div>'+printedMenuPreview(p)+'</div></section><section class="section menu-order-page"><div class="wrap">'+tableControls("menu")+'<div class="menu-order-heading"><div><h2>Browse dishes</h2></div><div class="menu-order-actions"><button class="btn order-bag-button" onclick="openCart()">'+icon('ShoppingBag')+' Your order <span class="bag-inline" '+(!orderEntryCount()?'hidden':'')+'>'+orderEntryCount()+'</span></button></div></div><div class="filterbar"><div class="tabs" id="menu-tabs">'+[['all','All dishes'],...db.categories.filter(c=>c.published).map(c=>[c.id,c.name])].map(([v,l])=>'<button class="tab '+(menuFilter===v?'active':'')+'" aria-pressed="'+(menuFilter===v)+'" onclick="setMenuFilter(\''+v+'\')">'+esc(l)+'</button>').join('')+'</div><div class="search">'+icon('Search')+'<input id="menu-search" aria-label="Search menu" placeholder="Search dishes…" value="'+esc(menuSearch)+'" oninput="menuSearch=this.value;renderMenuItems()"></div></div><p id="menu-count" style="font-size:14px;margin:4px 0 18px"></p><div class="grid menu-grid" id="menu-items"></div><p class="form-note">Illustrative menu and prices. Ordering is a demonstration only; please confirm ingredients, allergies, pricing and availability before launch.</p></div></section>'+promoBand()}
function updateCartUI(){
 updateOrderEntry();
 if(route==='menu'&&$('#menu-items'))renderMenuItems();
 if(route==='home')document.querySelectorAll('.featured-grid .order-food').forEach((el,i)=>{let list=liveMenu().filter(m=>m.featured).slice(0,4);if(!list.length)list=liveMenu().slice(0,4);if(list[i])el.outerHTML=food(list[i])});
 if($('#cart-content'))renderCartContent();
}
function addFood(mid,qty=1,note='',source='menu'){
 let m=liveMenu().find(x=>x.id===mid&&x.available);if(!m){toast('This dish is not available right now.');return false}
 qty=Math.max(1,Math.min(50,Math.floor(Number(qty)||1)));note=String(note||'').trim().slice(0,200);
 let x=cart.find(x=>x.id===mid&&x.note===note);if(x)x.qty=Math.min(50,x.qty+qty);else cart.push({key:id(),id:mid,qty,note});
 saveCart();updateCartUI();
 if(source==='menu'&&!$('#cart-content')&&['home','menu'].includes(route))cartFeedback(m);
 else if($('#cart-content')){const status=$('#cart-add-status');if(status)status.textContent=m.name+' added to your order.'}
 else toast(m.name+' added to your order.');
 return true;
}
function changeSimple(mid,delta){let x=cart.find(x=>x.id===mid&&!x.note);if(x)changeCart(x.key,delta);else if(delta>0)addFood(mid)}
function changeCart(key,delta){let x=cart.find(x=>x.key===key);if(!x)return;x.qty=Math.max(0,Math.min(50,x.qty+delta));cart=cart.filter(i=>i.qty>0);saveCart();updateCartUI()}
function removeCart(key){cart=cart.filter(x=>x.key!==key);saveCart();updateCartUI();toast('Item removed from your order.')}
function dismissOrderFeedback(){clearTimeout(toastTimer);$('#toast').innerHTML=''}
function cartFeedback(m){
 const r=suggestedAddons(m.id,null,1)[0];
 $('#toast').innerHTML='<div class="order-feedback order-feedback-upsell" aria-label="Dish added to order"><div class="feedback-top"><img src="'+imgURL(m.image)+'" alt=""><div><strong>'+esc(m.name)+' added</strong><small>'+cartCount()+' '+(cartCount()===1?'item':'items')+' in your order</small></div><button class="feedback-view" type="button" onclick="openCart(\'cart\')">View order</button><button class="feedback-dismiss" type="button" aria-label="Dismiss order notification" onclick="dismissOrderFeedback()">'+icon('X')+'</button></div>'+(r?'<div class="feedback-pairing"><div class="feedback-label">Pairs well with your order</div>'+suggestionRow(r,'feedback')+'</div>':'')+'</div>';
 clearTimeout(toastTimer);
 const expire=()=>{const el=$('.order-feedback-upsell');if(el&&(el.matches(':hover')||el.contains(document.activeElement)))toastTimer=setTimeout(expire,2000);else dismissOrderFeedback()};
 toastTimer=setTimeout(expire,r?12000:6500);
}
function submitDishOrder(event,mid){event.preventDefault();const f=event.currentTarget.elements;if(addFood(mid,f.quantity.value,f.note.value)){closeModal();openCart('cart')}}
function foodDetail(i){let m=liveMenu().find(x=>x.id===i);if(!m)return;let related=liveMenu().filter(x=>x.id!==i&&(x.category===m.category||x.featured)).slice(0,3);modal('<div class="detail-layout"><div class="detail-photo">'+photo(m.image,m.name)+'</div><div class="detail-content">'+eyebrow(categoryName(m.category))+'<h2>'+esc(m.name)+'</h2><div class="detail-priceline"><span class="price">'+money(m.price)+'</span><span class="pill '+(m.available?'green':'red')+'">'+(m.available?'Available':'Currently unavailable')+'</span></div><p>'+esc(m.description)+'</p>'+(m.diet?'<div class="detail-diet">'+icon('Leaf')+esc(m.diet)+'</div>':'')+(m.available?'<form class="detail-order-form" onsubmit="submitDishOrder(event,\''+m.id+'\')"><label class="field"><span>Special instructions (optional)</span><input name="note" maxlength="200" placeholder="E.g. no onions"></label><div class="detail-order-bottom"><label class="field"><span>Quantity</span><input type="number" name="quantity" min="1" max="50" value="1" required></label><button type="submit" class="btn">'+icon('ShoppingBag')+' Add to order'+'</button></div></form>':action('Continue browsing','closeModal()','ghost'))+'</div></div>'+(related.length?'<div class="detail-related"><h3>You might also enjoy</h3><div class="grid three">'+related.map(x=>'<button class="gallery-tile" onclick="foodDetail(\''+x.id+'\')">'+photo(x.image,x.name)+'<div>'+esc(x.name)+'<small>'+money(x.price)+'</small></div></button>').join('')+'</div></div>':''),true)}
function offerDetail(i,fromSheet=false){
 let o=db.offers.find(x=>x.id===i);if(!o)return;const returnFocus=fromSheet?modalFocus:null;hideOfferPopup(false);let status=offerStatus(o);
 modal('<div class="detail-layout offer-detail"><div class="detail-photo">'+photo(o.image,o.title)+'</div><div class="detail-content">'+eyebrow(o.code?'Dine-in ordering offer':'Dining offer')+'<h2>'+esc(o.title)+'</h2><div class="detail-priceline">'+(o.code?'<span class="pill red">'+esc(o.discount)+'</span><span class="offer-code">'+icon('Tag')+esc(o.code)+'</span>':'<span class="price">'+money(o.price)+'</span><del>'+money(o.old)+'</del><span class="pill red">'+esc(status==='Active'?o.discount:status)+'</span>')+'</div><p>'+esc(o.description)+'</p><div class="offer-date">'+icon('CalendarDays')+dateLabel(o.start)+' – '+dateLabel(o.end)+'</div><div class="terms"><strong>Terms &amp; conditions</strong><p>'+esc(o.terms)+'</p></div><div class="actions">'+(status==='Active'?(o.code?action('Apply offer & order',"activateOffer('"+o.id+"')"):btn(o.cta||'Book a table','reserve')):action('Back to offers','closeModal()','ghost'))+(fromSheet?action('All offers','drawer()','ghost'):'')+'</div></div></div>',true);
 if(returnFocus?.isConnected)modalFocus=returnFocus;
}
function activateOffer(i){let o=activeOffers().find(x=>x.id===i&&x.code);if(!o)return;promoCode=o.code;try{sessionStorage.setItem('kt-promo',promoCode)}catch{};closeModal();if(route==='menu')render();else location.hash='#menu';toast('Offer applied. Your discount will appear in your order.')}
try{promoCode=sessionStorage.getItem('kt-promo')||''}catch{}
function markOffersSeen(){try{sessionStorage.setItem('kt-offer-session-v4','1')}catch{}}
function hideOfferPopup(mark=true){
 clearTimeout(offerTimer);
 if($('#overlay .offers-sheet'))closeModal();
 $('#offer-pop').innerHTML='';
 if(mark)markOffersSeen();
}
function offerSheetValue(o){
 return o.code?'<span class="sheet-promo-code">'+icon('Tag')+' '+esc(o.code)+'</span>':'<span class="sheet-offer-amount"><strong>'+money(o.price)+'</strong>'+(Number(o.old)>Number(o.price)?'<del>'+money(o.old)+'</del>':'')+'</span>';
}
function offerSheetCard(o,featured=false){
 const click='offerDetail(\''+o.id+'\',true)', label=o.code?'View & apply':'View offer', date='Until '+esc(dateLabel(o.end));
 if(featured)return '<article class="sheet-feature"><div class="sheet-feature-art">'+photo(o.image,'')+'<div class="sheet-feature-caption"><span class="sheet-feature-discount">'+esc(o.discount)+'</span><h3>'+esc(o.title)+'</h3><span class="sheet-feature-date">'+icon('CalendarDays')+' '+date+'</span></div></div><div class="sheet-feature-body"><p>'+esc(o.description)+'</p><div class="sheet-feature-actions">'+offerSheetValue(o)+'<button class="sheet-offer-action" type="button" onclick="'+click+'">'+esc(label)+'</button></div></div></article>';
 return '<button class="sheet-offer" type="button" aria-label="'+esc(label+' — '+o.title+', '+o.discount+', '+dateLabel(o.end))+'" onclick="'+click+'"><span class="sheet-offer-photo">'+photo(o.image,'')+'</span><span class="sheet-offer-body"><span class="sheet-offer-top"><strong class="sheet-offer-name">'+esc(o.title)+'</strong><span class="sheet-offer-discount">'+esc(o.discount)+'</span></span><span class="sheet-offer-meta">'+offerSheetValue(o)+'<span class="sheet-offer-date">'+date+'</span></span></span><span class="sheet-offer-view" aria-hidden="true">Details</span></button>';
}
function offersCollection(offers){
 if(!offers.length)return '<p class="sheet-empty">Check the menu for our regular dishes.</p>';
 const featured=offers.find(o=>o.code)||offers[0], other=offers.filter(o=>o.id!==featured.id);
 return offerSheetCard(featured,true)+(other.length?'<div class="sheet-collection-heading"><h3>More dining offers</h3></div><div class="sheet-offer-grid">'+other.map(o=>offerSheetCard(o)).join('')+'</div>':'');
}
function openOfferSheet(automatic=false){
 clearTimeout(offerTimer);
 const offers=activeOffers();if(automatic&&(!offers.length||route!=='home'||!db.settings.popup||$('#overlay').innerHTML||window.scrollY>innerHeight*.85))return;
 const existing=$('#overlay [role="dialog"]'),focus=existing?modalFocus:document.activeElement;
 modalFocus=focus;dismissOrderFeedback();
 $('#overlay').innerHTML='<div class="modal-backdrop offer-sheet-backdrop" onclick="if(event.target===this)hideOfferPopup()"><section class="offers-sheet" role="dialog" aria-modal="true" aria-labelledby="offers-sheet-title"><header class="offers-sheet-header"><div><h2 id="offers-sheet-title">Special offers</h2><p>'+(offers.length?offers.length+' '+(offers.length===1?'offer':'offers')+' available for dine-in':'No active offers at the moment.')+'</p></div><button type="button" class="sheet-close" aria-label="Close special offers" onclick="hideOfferPopup()">'+icon('X')+'</button></header><div class="offers-sheet-content">'+offersCollection(offers)+'</div><footer class="offers-sheet-footer">'+(route!=='offers'?'<a class="btn ghost" href="#offers" onclick="hideOfferPopup()">Explore all offers</a>':'<button type="button" class="btn ghost" onclick="hideOfferPopup()">Continue browsing</button>')+'</footer></section></div>';
 document.body.style.overflow='hidden';
 markOffersSeen();$('#overlay .sheet-close')?.focus({preventScroll:true});
}
function drawer(){openOfferSheet(false)}
function showOfferPopup(){openOfferSheet(true)}
function scheduleOffer(){
 clearTimeout(offerTimer);if(route!=='home'||!db.settings.popup||db.settings.popupFrequency==='On request'||!activeOffers().length)return;
 let seen=false;try{seen=sessionStorage.getItem('kt-offer-session-v4')==='1'}catch{}
 if(db.settings.popupFrequency==='Always on homepage'||!seen)offerTimer=setTimeout(showOfferPopup,5500)
}
const tablePickerOpen={menu:false,cart:false,checkout:false};
const tableDraft={menu:diningTable,cart:diningTable,checkout:diningTable};
let pendingTablePicker=false;
let diningClaim='',staffSelectedTable='01';try{diningClaim=sessionStorage.getItem('kt-table-claim')||''}catch{}
function floorPlanLegend(staff=false,reserve=false){return '<div class="floor-legend"><span><i class="floor-key available"></i>Available</span><span><i class="floor-key occupied"></i>'+(reserve?'Reserved':'Occupied')+'</span>'+(reserve?'<span><i class="floor-key too-small"></i>Too small</span>':'')+'<span><i class="floor-key selected"></i>'+(staff?'Selected table':'Your selection')+'</span></div>'}
function tableShape(t,selected,staff,suffix){
 const booking=suffix==='reserve',slot=booking?reservationSlot():null,booked=booking&&reservationBooked(t.number,slot),tooSmall=booking&&t.seats<slot.guests,occupied=booking?booked:getTableStatus(t.number)==='Occupied',unavailable=booking?(booked||tooSmall||!reservationSlotValid(slot)):!staff&&occupied&&t.number!==diningTable,active=t.number===selected,state=active&&!staff?'selected':occupied?'occupied':tooSmall?'too-small':'available';
 const status=active&&!staff?'Selected':occupied?(booking?'Reserved':'Occupied'):tooSmall?'Too small':booking&&!reservationSlotValid(slot)?'Choose time':'Available';
 const chairs=Array.from({length:t.seats/2},()=>'<i class="floor-chair"></i>').join('');
 const label='Table '+t.number+', '+t.seats+' seats, '+status;
 return '<button type="button" class="floor-table '+state+(active?' is-selected':'')+' seats-'+t.seats+'" data-floor-table="'+t.number+'" aria-label="'+label+'" aria-pressed="'+active+'" '+(unavailable?'disabled':'')+' onclick="'+(staff?'selectStaffTable(\''+t.number+'\')':booking?'chooseReservationTable(\''+t.number+'\')':'chooseDiningTable(\''+t.number+'\',\''+suffix+'\')')+'"><span class="floor-furniture" aria-hidden="true"><span class="floor-chairs">'+chairs+'</span><span class="floor-tabletop"><b>'+t.number+'</b>'+(active?'<span class="floor-check">'+icon('Check')+'</span>':'')+'</span><span class="floor-chairs">'+chairs+'</span></span><span class="floor-table-caption"><span>'+t.seats+' seats</span><span class="floor-table-state">'+status+'</span></span></button>'
}
function restaurantFloorPlan(suffix,selected='',staff=false){
 return '<div class="floor-plan" aria-label="Restaurant floor plan"><div class="floor-windows"><span></span><span></span><span></span></div>'+tableZones.map(zone=>'<section class="floor-zone"><h4>'+zone.name+'</h4><div class="floor-tables">'+zone.tables.map(([num])=>tableShape(seatingRecord(num),selected,staff,suffix)).join('')+'</div></section>').join('')+'<div class="floor-entrance"><span></span><div>'+icon('ChevronUp')+' Entrance</div><span></span></div></div>'
}
function tableSelectionSummary(t,suffix){
 if(!t)return '<div class="floor-selection-empty"><div class="floor-summary-icon">'+icon('MapPin')+'</div><h4>No table selected</h4><p>Tap an available table on the floor plan to see its details.</p></div><button type="button" class="btn block floor-confirm" disabled>Confirm table '+icon('ChevronRight')+'</button>';
 return '<div class="floor-selected-detail"><div class="floor-summary-icon">'+icon('CircleCheck')+'</div><span class="floor-summary-kicker">YOUR TABLE</span><h4>Table '+t.number+'</h4><div class="floor-detail-row">'+icon('UsersRound')+' <span>Seats '+t.seats+'</span></div><div class="floor-detail-row">'+icon('MapPin')+' <span>'+t.zone+'</span></div></div><button type="button" class="btn block floor-confirm" onclick="confirmDiningTable(\''+suffix+'\')">Confirm table '+icon('ChevronRight')+'</button>'+(t.number!==diningTable?'<button type="button" class="table-clear draft-clear" onclick="clearTableDraft(\''+suffix+'\')">'+icon('X')+' Clear selection</button>':'')
}
let reservationSelection='';
function reservationDate(offset=0){
 const dt=new Date(Date.now()+offset*86400000);
 const parts=Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Kathmandu',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(dt).map(x=>[x.type,x.value]));
 return parts.year+'-'+parts.month+'-'+parts.day;
}
function reservationSlot(){
 const f=$('#reservation-form')?.elements;return {date:f?.date?.value??reservationDate(1),time:f?.time?.value??'19:00',guests:Math.max(1,Number(f?.guests?.value)||2)};
}
function reservationBooked(t,slot){
 return db.enquiries.some(e=>e.type==='Reservation'&&e.preferredTable==='Table '+t&&e.date===slot.date&&e.time===slot.time&&!['Cancelled','Rejected','Resolved'].includes(e.status));
}
function reservationSlotValid(slot){
 const today=reservationDate(),now=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Kathmandu',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date());
 return !!(slot.date&&slot.time&&(slot.date>today||(slot.date===today&&slot.time>now)));
}
function reservationAvailable(t,slot){const record=seatingRecord(t);return !!(record&&reservationSlotValid(slot)&&record.seats>=slot.guests&&!reservationBooked(t,slot))}
function reservationPlan(){
 const slot=reservationSlot(),t=seatingRecord(reservationSelection),available=tableLayout.filter(x=>reservationAvailable(x.number,slot)).length;
 const detail=t?'<div class="floor-selected-detail"><div class="floor-summary-icon">'+icon('CircleCheck')+'</div><h4>Table '+t.number+'</h4><div class="floor-detail-row">'+icon('UsersRound')+' Seats '+t.seats+'</div><div class="floor-detail-row">'+icon('MapPin')+' '+esc(t.zone)+'</div></div><button type="button" class="table-clear" onclick="clearReservationTable()">'+icon('X')+' Clear preference</button>':'<div class="floor-selection-empty"><div class="floor-summary-icon">'+icon('MapPin')+'</div><h4>'+(slot.guests>6?'Planning a larger gathering?':'Choose a preferred table')+'</h4><p>'+(slot.guests>6?'Leave the selection blank and our team can arrange group seating.':'Select a table that fits your party, or leave the choice to our team.')+'</p></div>';
 return '<div class="floor-plan-heading"><div><h3>Restaurant floor plan</h3><p>'+(reservationSlotValid(slot)?available+' suitable '+(available===1?'table':'tables')+' for '+slot.guests+' '+(slot.guests===1?'guest':'guests'):'Choose a future date and time to view tables')+'</p></div>'+floorPlanLegend(false,true)+'</div><div class="floor-layout">'+restaurantFloorPlan('reserve',reservationSelection)+'<aside class="floor-selection" aria-live="polite">'+detail+'<p class="floor-footnote">Seating availability is illustrative. Your table preference is subject to restaurant confirmation.</p></aside></div>';
}
function syncReservationPlan(){
 const slot=reservationSlot();if(reservationSelection&&!reservationAvailable(reservationSelection,slot))reservationSelection='';
 const plan=$('#reservation-plan');if(plan)plan.innerHTML=reservationPlan();
 const f=$('#reservation-form');if(f)f.elements.preferredTable.value=reservationSelection?'Table '+reservationSelection:'';
}
function chooseReservationTable(t){if(!reservationAvailable(t,reservationSlot()))return;reservationSelection=t;syncReservationPlan();document.querySelector('#reservation-plan [data-floor-table="'+t+'"]')?.focus({preventScroll:true})}
function clearReservationTable(){reservationSelection='';syncReservationPlan();document.querySelector('#reservation-plan .floor-table:not(:disabled)')?.focus({preventScroll:true})}
function submitReservation(e){
 e.preventDefault();const f=e.currentTarget;
 if(!reservationSlotValid(reservationSlot())){toast('Choose a future date and time for your visit.');f.elements.time.focus();return}
 if(reservationSelection&&!reservationAvailable(reservationSelection,reservationSlot())){syncReservationPlan();toast('That table is no longer available. Please choose another.');return}
 f.elements.preferredTable.value=reservationSelection?'Table '+reservationSelection:'No preference';
 submitGuest(e,'Reservation');reservationSelection='';syncReservationPlan();
}
function reservePage(){
 reservationSelection='';
 return intro('reserve')+'<section class="section reservation-section"><div class="wrap reservation-layout"><form id="reservation-form" class="form-card reservation-form" onsubmit="submitReservation(event)"><div class="reservation-heading"><div><h2>Plan your visit</h2><p>Choose a date, time and seating preference.</p></div><span class="reservation-heading-icon">'+icon('CalendarDays')+'</span></div><div class="reservation-slot" oninput="syncReservationPlan()" onchange="syncReservationPlan()">'+field('Preferred date','date','date',true,reservationDate(1)).replace(/min="[^"]*"/,'min="'+reservationDate()+'"')+field('Preferred time','time','time',true,'19:00')+field('Guests','guests','number',true,'2')+'</div><input type="hidden" name="preferredTable" value=""><div id="reservation-plan" class="reservation-plan">'+reservationPlan()+'</div><div class="reservation-contact"><h3>Your details</h3><div class="form-grid">'+field('Full name','name')+field('Phone number','phone','tel')+'<div class="full">'+field('Email address','email','email')+'</div><div class="full">'+field('Special request (optional)','message','textarea',false)+'</div><label class="check-field full"><input type="checkbox" required> I agree to submit this information for reservation follow-up.</label></div><button class="btn block" type="submit">'+icon('CalendarCheck')+' Request reservation</button><p class="form-note">Request only. This prototype saves submissions to the demo CMS; no email or live booking is made.</p></div></form><aside class="form-aside reservation-aside">'+photo(db.pages.reserve.banner,'A table set for a special evening')+'<h3>We look forward to welcoming you.</h3><p>Settle in with good food and good company. Tell us what you have in mind and we’ll do our best to make it special.</p><div class="reservation-aside-note">'+icon('CalendarCheck')+'<div><strong>Reservation requests</strong><span>Our team will review and confirm your preferred seating.</span></div></div><a class="reservation-aside-note" href="#parties">'+icon('UsersRound')+'<div><strong>Planning a group event?</strong><span>Explore private events and celebrations.</span></div>'+icon('ChevronRight')+'</a></aside></div></section>';
}
function tableControls(suffix='cart'){
 const t=seatingRecord(diningTable),open=tablePickerOpen[suffix],selected=seatingRecord(tableDraft[suffix]),stats=tableStats();
 return '<div class="table-controls '+(open?'is-open':'')+'" data-table-controls="'+suffix+'"><div class="table-order-context"><div class="table-context-copy"><span class="table-context-icon">'+icon(t?'CircleCheck':'LayoutDashboard')+'</span><div><strong data-table-label>'+(t?'Table '+t.number+' selected':'Table selection (optional)')+'</strong><small>'+(t?t.seats+' seats · '+t.zone+' · Dine-in order':'Select your table if known, or order without one.')+'</small></div></div><div class="table-context-actions">'+(t?'<button type="button" class="table-clear" onclick="clearDiningTable(\''+suffix+'\')" aria-label="Clear selected table">'+icon('X')+' Clear table</button>':'')+'<button type="button" class="btn ghost small table-toggle" data-table-toggle aria-expanded="'+open+'" onclick="toggleTablePicker(\''+suffix+'\')">'+(open?'Hide layout':t?'Change table':'Select table')+icon(open?'ChevronUp':'ChevronDown')+'</button></div></div>'+(open?'<div class="table-plan-content"><div class="floor-plan-heading"><div><h3>Restaurant floor plan</h3><p>'+stats.available+' available · '+stats.occupied+' occupied</p></div>'+floorPlanLegend()+'</div><div class="floor-layout">'+restaurantFloorPlan(suffix,selected?.number) +'<aside class="floor-selection" aria-live="polite">'+tableSelectionSummary(selected,suffix)+'<p class="floor-footnote">Choose the table you will be dining at. This is not an advance reservation.</p></aside></div></div>':'')+'</div>'
}
function refreshTableControls(){document.querySelectorAll('[data-table-controls]').forEach(el=>{el.outerHTML=tableControls(el.dataset.tableControls)})}
function focusTablePicker(suffix){
 const el=document.querySelector('[data-table-controls="'+suffix+'"]');if(!el)return;
 el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
 (el.querySelector('.floor-table:not(:disabled)')||el.querySelector('[data-table-toggle]'))?.focus({preventScroll:true});
}
function requestTableSelection(suffix='menu'){
 if(diningTable)return;
 if(suffix==='cart'&&$('#cart-content')){tablePickerOpen.cart=true;refreshTableControls();focusTablePicker('cart')}
 else if(suffix==='checkout'&&route==='checkout'){tablePickerOpen.checkout=true;refreshTableControls();focusTablePicker('checkout')}
 else {if($('#overlay .modal')||$('#overlay .drawer'))closeModal();tablePickerOpen.menu=true;tableDraft.menu='';if(route==='menu'){refreshTableControls();focusTablePicker('menu')}else{pendingTablePicker=true;location.hash='#menu'}}
 toast('Choose a table if you know where you are seated.');
}
function toggleTablePicker(suffix){
 tablePickerOpen[suffix]=!tablePickerOpen[suffix];tableDraft[suffix]=diningTable;refreshTableControls();
 document.querySelector('[data-table-controls="'+suffix+'"] [data-table-toggle]')?.focus()
}
function chooseDiningTable(t,suffix){
 if(!tableNumbers.includes(t)||(getTableStatus(t)==='Occupied'&&t!==diningTable))return;
 tableDraft[suffix]=t;refreshTableControls();
 document.querySelector('[data-table-controls="'+suffix+'"] [data-floor-table="'+t+'"]')?.focus({preventScroll:true})
}
function setDiningTable(t,claim=false){
 const next=tableNumbers.includes(t)?t:'';
 if(next!==diningTable&&diningClaim===diningTable&&diningClaim){db.tables[diningClaim].status='Available';diningClaim=''}
 if(claim&&next&&getTableStatus(next)==='Available'){db.tables[next].status='Occupied';diningClaim=next}
 diningTable=next;
 try{sessionStorage.setItem('kt-dining-table',diningTable);sessionStorage.setItem('kt-table-claim',diningClaim)}catch{}
 Object.keys(tablePickerOpen).forEach(key=>{tablePickerOpen[key]=false;tableDraft[key]=diningTable});save();refreshTableControls();updateCartUI()
}
function clearTableDraft(suffix){
 if(!Object.hasOwn(tableDraft,suffix))return;
 tableDraft[suffix]=diningTable;refreshTableControls();
 document.querySelector('[data-table-controls="'+suffix+'"] .floor-table:not(:disabled)')?.focus({preventScroll:true});
}
function clearDiningTable(suffix){
 if(!diningTable)return;
 const previous=diningTable,unsubmittedClaim=diningClaim===previous;
 setDiningTable('');
 // A scanned-table demo URL must not restore a selection the guest explicitly cleared.
 if(location.hash.startsWith('#menu/table/'))history.replaceState(history.state,'',location.pathname+location.search+'#menu');
 document.querySelector('[data-table-controls="'+suffix+'"] [data-table-toggle]')?.focus({preventScroll:true});
 toast(unsubmittedClaim?'Table '+previous+' cleared and available again.':'Table selection cleared. Any submitted orders remain unchanged.');
}
function confirmDiningTable(suffix){
 const next=tableDraft[suffix];if(!tableNumbers.includes(next)||(getTableStatus(next)==='Occupied'&&next!==diningTable)){toast('That table is no longer available. Choose another table.');return}
 setDiningTable(next,true);
 document.querySelector('[data-table-controls="'+suffix+'"] [data-table-toggle]')?.focus({preventScroll:true});toast('Table '+next+' selected. Your order will be sent to this table.')
}
function resetTablePicker(){
 diningClaim='';staffSelectedTable='01';Object.keys(tablePickerOpen).forEach(key=>{tablePickerOpen[key]=false;tableDraft[key]=''});try{sessionStorage.removeItem('kt-table-claim')}catch{}
}
function selectStaffTable(t){if(!tableNumbers.includes(t))return;staffSelectedTable=t;render();document.querySelector('[data-floor-table="'+t+'"]')?.focus({preventScroll:true})}
function changeTableStatus(t,status){
 if(!tableNumbers.includes(t)||!['Available','Occupied'].includes(status))return;
 if(status==='Available'&&diningTable===t){diningClaim='';setDiningTable('')}
 db.tables[t].status=status;save();render();toast('Table '+t+' is now '+status.toLowerCase()+'.')
}
function tableAdmin(){
 const stats=tableStats(),t=seatingRecord(staffSelectedTable)||tableLayout[0],status=getTableStatus(t.number),active=db.orders.filter(o=>o.table===t.number&&!['Served','Cancelled'].includes(o.status));
 return adminTitle('Tables & seating','Manage seating availability and see where guests are dining.',btn('Open guest menu','menu','ghost'))+'<div class="admin-cards seating-admin-cards">'+[['Available tables',stats.available,'Ready for guests','CircleCheck'],['Occupied tables',stats.occupied,'In use','UsersRound'],['Total capacity',stats.seats,'Across '+tableNumbers.length+' tables','LayoutDashboard']].map(x=>'<div class="stat"><div class="stat-top"><small>'+x[0]+'</small><span class="stat-icon">'+icon(x[3])+'</span></div><strong>'+x[1]+'</strong><span>'+esc(x[2])+'</span></div>').join('')+'</div><div class="admin-panel seating-admin-panel"><div class="panel-head"><h3>Restaurant floor plan</h3>'+floorPlanLegend(true)+'</div><div class="panel-body floor-layout">'+restaurantFloorPlan('staff',t.number,true)+'<aside class="floor-selection"><div class="floor-selected-detail"><div class="floor-summary-icon">'+icon('LayoutDashboard')+'</div><h4>Table '+t.number+'</h4><span class="pill '+(status==='Available'?'green':'red')+'">'+status+'</span><div class="floor-detail-row">'+icon('UsersRound')+' Seats '+t.seats+'</div><div class="floor-detail-row">'+icon('MapPin')+' '+t.zone+'</div><div class="floor-detail-row">'+icon('ShoppingBag')+' '+active.length+' active '+(active.length===1?'order':'orders')+'</div></div><button type="button" class="btn block floor-confirm" onclick="changeTableStatus(\''+t.number+'\',\''+(status==='Available'?'Occupied':'Available')+'\')">'+(status==='Available'?'Mark occupied':'Release table')+'</button><a class="btn ghost block small" href="#admin/orders">View table orders '+icon('ChevronRight')+'</a><p class="floor-footnote">Release a table when guests have finished dining. Availability is simulated in this browser.</p></aside></div></div><div class="note">The layout, capacities, and occupancy are illustrative. Table availability changes are stored locally for the prototype, not shared in real time across devices.</div>'
}
function summaryRows(){let t=totals();return '<div class="cost-lines"><div><span>Food subtotal</span><strong>'+money(t.subtotal)+'</strong></div>'+(t.discount?'<div class="discount-line"><span>Offer discount ('+esc(promoCode)+')</span><strong>− '+money(t.discount)+'</strong></div>':'')+'<div class="cost-total"><span>Order total</span><strong>'+money(t.total)+'</strong></div></div><p class="cost-note">Pay your bill at the restaurant. This prototype only simulates sending orders.</p>'}
function promoField(suffix='cart'){return '<form class="promo-form" onsubmit="applyCode(event)"><label class="sr-only" for="promo-input-'+suffix+'">Promo code</label><input id="promo-input-'+suffix+'" name="code" placeholder="Enter promo code" value="'+esc(promoCode)+'"><button type="submit" class="btn ghost small">Apply</button></form>'+(promo()?'<div class="promo-success">'+icon('CircleCheck')+' '+esc(promoCode)+' applied <button type="button" onclick="clearCode()">Remove</button></div>':'')}
function applyCode(e){e.preventDefault();let code=e.target.elements.code.value.trim().toUpperCase(),o=activeOffers().find(x=>x.code?.toUpperCase()===code);if(!o){toast('That promotion code is not active.');return}promoCode=o.code;try{sessionStorage.setItem('kt-promo',promoCode)}catch{};updateCartUI();toast('Promotion applied to your order.')}
function clearCode(){promoCode='';try{sessionStorage.removeItem('kt-promo')}catch{};updateCartUI();toast('Promotion removed.')}
function cartList(){return currentCart().map(({item,menu})=>'<article class="cart-row"><img src="'+imgURL(menu.image)+'" alt=""><div class="cart-item-info"><strong>'+esc(menu.name)+'</strong><span>'+money(menu.price)+' each</span>'+(item.note?'<small>'+esc(item.note)+'</small>':'')+'<div class="cart-item-controls"><div class="mini-qty"><button aria-label="Decrease '+esc(menu.name)+' quantity" onclick="changeCart(\''+item.key+'\',-1)">'+icon('Minus')+'</button><span>'+item.qty+'</span><button aria-label="'+'Increase '+esc(menu.name)+' quantity" onclick="changeCart(\''+item.key+'\',1)">'+icon('Plus')+'</button></div><button class="text-btn" onclick="removeCart(\''+item.key+'\')">Remove</button></div></div><strong class="cart-line-price">'+money(menu.price*item.qty)+'</strong></article>').join('')}
function defaultOrderTab(){return cartCount()?'cart':activeGuestCount()?'active':ownOrders().length?'past':'cart'}
function ordersForTab(tab){const records=ownOrders();const lookup=db.orders.find(o=>o.id===lookupOrderRef);if(lookup&&!records.some(o=>o.id===lookup.id))records.unshift(lookup);return records.filter(o=>tab==='active'?orderIsActive(o):!orderIsActive(o))}
function setOrderDrawerTab(tab,preferred=''){
 if(!['cart','active','past'].includes(tab))return;
 const sameTab=orderDrawerTab===tab;orderDrawerTab=tab;orderJustSent='';
 if(tab!=='cart'){let records=ordersForTab(tab);expandedOrderRef=preferred&&records.some(o=>o.id===preferred)?preferred:sameTab&&records.some(o=>o.id===expandedOrderRef)?expandedOrderRef:tab==='active'&&records.length===1?records[0].id:''}
 if(!$('#cart-content')){openCart(tab);return}
 renderCartContent(true);document.querySelector('[data-order-tab="'+tab+'"]')?.focus({preventScroll:true});
}
function openCart(tab=''){
 const next=['cart','active','past'].includes(tab)?tab:defaultOrderTab();
 if($('#cart-content')){setOrderDrawerTab(next);return}
 orderDrawerTab=next;tablePickerOpen.cart=false;tableDraft.cart=diningTable;lookupOrderRef='';orderJustSent='';
 if(next!=='cart'){const list=ordersForTab(next);expandedOrderRef=next==='active'&&list.length===1?list[0].id:''}
 clearTimeout(toastTimer);$('#toast').innerHTML='';hideOfferPopup(false);closeGuestNavigation();modalFocus=document.activeElement;
 $('#overlay').innerHTML='<div class="modal-backdrop cart-backdrop" onclick="if(event.target===this)closeModal()"><aside class="drawer cart-drawer unified-order-drawer" aria-modal="true" role="dialog" aria-labelledby="unified-order-title"><div class="drawer-head"><div><h2 id="unified-order-title">Your order</h2><span>Dine-in orders</span></div><button aria-label="Close order" onclick="closeModal()">'+icon('X')+'</button></div><nav class="order-drawer-tabs" aria-label="Order views"></nav><div class="drawer-content" id="cart-content" role="region" aria-label="Order contents"></div><div id="order-drawer-footer" class="order-drawer-footer"></div></aside></div>';
 document.body.style.overflow='hidden';renderCartContent(true);$('#overlay .drawer-head button')?.focus();
}
function browseFromOrders(){closeModal();if(route!=='menu')location.hash='#menu'}
function orderDrawerTabs(){const tabs=[['cart','Cart',cartCount()],['active','Active',activeGuestCount()],['past','Past',ownOrders().filter(o=>!orderIsActive(o)).length]];return tabs.map(([v,label,n])=>'<button type="button" class="order-drawer-tab '+(orderDrawerTab===v?'active':'')+'" data-order-tab="'+v+'" aria-pressed="'+(orderDrawerTab===v)+'" onclick="setOrderDrawerTab(this.dataset.orderTab)">'+label+(n?'<span class="order-tab-count">'+n+'</span>':'')+'</button>').join('')}
function cartDraftContent(){if(!cartCount())return '<div class="order-drawer-empty"><span class="order-empty-mark">'+icon('ShoppingBag')+'</span><h3>Your cart is empty</h3><p>Choose dishes from our menu and send your order straight to the kitchen.</p><button class="btn" type="button" onclick="browseFromOrders()">Explore the menu</button>'+(activeGuestCount()?'<button class="order-plain-link" type="button" onclick="setOrderDrawerTab(\'active\')">View active orders</button>':'')+'</div>';
 const t=totals();return '<div class="cart-fulfillment">'+tableControls('cart')+'</div><div class="cart-list">'+cartList()+'</div>'+recommendationSection('cart',null,2)+'<p id="cart-add-status" class="cart-add-status" role="status" aria-live="polite"></p><div class="cart-summary"><h3>Order summary</h3><label class="field"><span>Kitchen instructions (optional)</span><textarea rows="2" maxlength="200" placeholder="E.g. serve dishes together" oninput="tableNote=this.value">'+esc(tableNote)+'</textarea></label>'+promoField('cart')+'<div class="cost-lines"><div><span>Food subtotal</span><strong>'+money(t.subtotal)+'</strong></div>'+(t.discount?'<div class="discount-line"><span>Offer discount ('+esc(promoCode)+')</span><strong>− '+money(t.discount)+'</strong></div>':'')+'</div><p class="cost-note">Pay your bill at the restaurant. This prototype only simulates sending orders.</p></div>'
}
function orderDrawerFooter(){if(orderDrawerTab==='cart'&&cartCount())return '<div class="drawer-total-line"><span>Order total</span><strong>'+money(totals().total)+'</strong></div><button type="button" class="btn block send-order-button" onclick="sendTableOrder()">'+icon('ConciergeBell')+' Send order to kitchen</button>';
 if(orderDrawerTab!=='cart')return '<button type="button" class="btn block" onclick="browseFromOrders()">'+icon('UtensilsCrossed')+' Order more dishes</button>';
 return '';
}
function renderCartContent(resetScroll=false){
 const container=$('#cart-content');if(!container)return;
 const oldScroll=container.scrollTop;$('.order-drawer-tabs').innerHTML=orderDrawerTabs();
 container.innerHTML=orderDrawerTab==='cart'?cartDraftContent():placedOrdersContent();
 const footer=$('#order-drawer-footer');footer.innerHTML=orderDrawerFooter();footer.hidden=!footer.innerHTML;
 container.scrollTop=resetScroll?0:oldScroll;
}
function sendTableOrder(){
 if(!cartCount()){toast('Your order is empty.');return}
 const table=tableNumbers.includes(diningTable)?diningTable:'';
 let t=totals(),ref='KT-O-'+id().slice(-8).toUpperCase();
 let order={id:ref,table,note:tableNote.trim().slice(0,200),items:currentCart().map(({item,menu})=>({name:menu.name,price:menu.price,quantity:item.qty,note:item.note,image:menu.image})),...t,promo:promo()?.code||'',status:'New',received:new Date().toISOString()};
 db.orders.unshift(order);if(table)db.tables[table].status='Occupied';rememberGuestOrder(ref);diningClaim='';try{sessionStorage.removeItem('kt-table-claim')}catch{};save();cart=[];saveCart();promoCode='';tableNote='';try{sessionStorage.removeItem('kt-promo')}catch{};lastOrderRef=ref;try{sessionStorage.setItem('kt-last-order',ref)}catch{};updateCartUI();if(!$('#cart-content'))openCart('active');orderDrawerTab='active';expandedOrderRef=ref;orderJustSent=ref;renderCartContent(true);$('.order-drawer-tab.active')?.focus({preventScroll:true});
}
const orderStages=['New','Accepted','Preparing','Ready','Served','Cancelled'];
const guestStatusLabels={New:'Received',Accepted:'Accepted',Preparing:'Preparing',Ready:'Ready to serve',Served:'Served',Cancelled:'Cancelled'};
const guestStatusMessages={New:'Your order has been received. The restaurant team will review it next.',Accepted:'The team has accepted your order and will begin preparing your dishes.',Preparing:'Your dishes are being prepared in the kitchen.',Ready:'Your dishes are ready. The restaurant team will serve them shortly.',Served:'Your dishes have been served. Enjoy your meal!',Cancelled:'This order has been cancelled. Contact the restaurant team if you have questions.'};
const guestStatusIcons={New:'ClipboardList',Accepted:'CircleCheck',Preparing:'ChefHat',Ready:'ConciergeBell',Served:'UtensilsCrossed',Cancelled:'X'};
function orderStateText(status,label=guestStatusLabels[status]||status){return '<span class="order-state-text state-'+esc(status.toLowerCase())+'"><span class="order-state-dot" aria-hidden="true"></span>'+esc(label)+'</span>'}
function orderDate(o){return new Date(o.received).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
function orderSteps(o){const step=orderStages.indexOf(o.status);return o.status==='Cancelled'?'':'<ol class="drawer-order-steps" aria-label="Order progress">'+orderStages.slice(0,5).map((stage,i)=>'<li class="'+(i===step?'current':i<step?'complete':'pending')+'" '+(i===step?'aria-current="step"':'')+'><span class="drawer-step-icon">'+icon(i<step?'Check':guestStatusIcons[stage])+'</span><span>'+esc(stage==='Ready'?'Ready':guestStatusLabels[stage])+'</span></li>').join('')+'</ol>'}
function togglePlacedOrder(ref){expandedOrderRef=expandedOrderRef===ref?'':ref;orderJustSent='';renderCartContent();const button=[...document.querySelectorAll('.placed-order-summary')].find(el=>el.dataset.ref===ref);button?.focus({preventScroll:true});if(expandedOrderRef===ref&&button&&button.getBoundingClientRect().top<$('.order-drawer-tabs').getBoundingClientRect().bottom)button.scrollIntoView({block:'start',behavior:'instant'})}
function refreshGuestOrders(){try{const saved=JSON.parse(localStorage.getItem('kathmandu-demo-v4')||'null');if(Array.isArray(saved?.orders))db.orders=saved.orders;if(saved?.tables)db.tables=saved.tables;guestOrderRefs=readGuestOrderRefs()}catch{};syncPlacedDrawer();const live=$('#order-refresh-feedback');if(live)live.textContent='Status refreshed.'}
function syncPlacedDrawer(){updateOrderEntry();if(!$('#cart-content'))return;if(orderDrawerTab==='cart'){$('.order-drawer-tabs').innerHTML=orderDrawerTabs();return}
 const selected=db.orders.find(o=>o.id===expandedOrderRef);if(selected&&((orderDrawerTab==='active'&&!orderIsActive(selected))||(orderDrawerTab==='past'&&orderIsActive(selected))))orderDrawerTab=orderIsActive(selected)?'active':'past';renderCartContent()
}
function placedOrderDetail(o){const qty=o.items.reduce((n,i)=>n+Number(i.quantity),0);return '<div class="placed-order-details"><div class="drawer-status-progress '+(o.status==='Cancelled'?'cancelled':'')+'"><p>'+esc(guestStatusMessages[o.status]||'The restaurant team will update your order.')+'</p>'+orderSteps(o)+'</div>'+(!tableNumbers.includes(o.table)&&orderIsActive(o)?'<p class="drawer-table-note">'+icon('MapPin')+' <span>The restaurant team can assign your table later.</span></p>':'')+'<div class="placed-items-heading"><h4>Ordered items</h4><span>'+qty+' '+(qty===1?'item':'items')+'</span></div><div class="checkout-items placed-items">'+o.items.map(m=>'<div><img src="'+imgURL(m.image)+'" alt=""><span><b>'+esc(m.name)+'</b><small>Qty '+m.quantity+' · '+money(m.price)+' each'+(m.note?' · '+esc(m.note):'')+'</small></span><strong>'+money(m.price*m.quantity)+'</strong></div>').join('')+'</div>'+(o.note?'<p class="placed-instructions"><strong>Kitchen instructions</strong><br>'+esc(o.note)+'</p>':'')+'<div class="placed-costs"><div><span>Subtotal</span><strong>'+money(o.subtotal)+'</strong></div>'+(o.discount?'<div class="discount-line"><span>Discount'+(o.promo?' ('+esc(o.promo)+')':'')+'</span><strong>− '+money(o.discount)+'</strong></div>':'')+'<div class="placed-total"><span>Order total</span><strong>'+money(o.total)+'</strong></div></div>'+recommendationSection('track',o,1)+'</div>'}
function placedOrderCard(o){const expanded=expandedOrderRef===o.id,qty=o.items.reduce((n,i)=>n+Number(i.quantity),0),step=orderStages.indexOf(o.status);return '<article class="placed-order '+(expanded?'expanded':'')+'"><button type="button" class="placed-order-summary" data-ref="'+esc(o.id)+'" aria-expanded="'+expanded+'" onclick="togglePlacedOrder(this.dataset.ref)"><div class="placed-order-top"><span class="placed-reference">'+esc(o.id)+'</span>'+orderStateText(o.status)+'</div><div class="placed-meta">'+esc(orderDate(o))+' <span>·</span> '+esc(orderTableLabel(o))+'</div>'+(expanded?'<div class="placed-expanded-summary"><span>'+qty+' '+(qty===1?'item':'items')+'</span><strong>'+money(o.total)+'</strong>'+icon('ChevronUp')+'</div>':'<div class="placed-preview">'+(o.items[0]?.image?'<img src="'+imgURL(o.items[0].image)+'" alt="">':'')+'<div><strong>'+esc(o.items[0]?.name||'Order')+(o.items.length>1?' <span class="placed-extra">+ '+(o.items.length-1)+' more</span>':'')+'</strong><small>'+qty+' '+(qty===1?'item':'items')+' · '+money(o.total)+'</small></div>'+icon('ChevronDown')+'</div>')+(!expanded&&orderIsActive(o)?'<div class="placed-mini-progress" aria-hidden="true">'+orderStages.slice(0,5).map((_,i)=>'<i class="'+(i<=step?'filled':'')+'"></i>').join('')+'</div>':'')+'</button>'+(expanded?placedOrderDetail(o):'')+'</article>'}
function lookupPlacedOrder(event){event.preventDefault();const input=event.currentTarget.elements.reference;const ref=input.value.trim().toUpperCase();const order=db.orders.find(o=>o.id.toUpperCase()===ref);if(!order){const msg=$('#order-lookup-error');if(msg)msg.textContent='Order not found in this browser. Check the reference.';return}lookupOrderRef=order.id;setOrderDrawerTab(orderIsActive(order)?'active':'past',order.id)}
function placedOrdersContent(){const past=orderDrawerTab==='past',list=ordersForTab(orderDrawerTab),lookup='<details class="order-reference-lookup"><summary>'+icon('Search')+' Find an order by reference '+icon('ChevronDown')+'</summary><form onsubmit="lookupPlacedOrder(event)"><label class="field"><span>Order reference</span><input name="reference" required placeholder="KT-O-…"></label><button type="submit" class="btn ghost small">Find order</button></form><p id="order-lookup-error" role="status"></p></details>';
 return (orderJustSent&&!past?'<div class="order-sent-confirmation" role="status">'+icon('CircleCheck')+'<span><strong>Order sent to the kitchen</strong><small>You can follow its progress here.</small></span></div>':'')+'<div class="placed-list-heading"><h3>'+(past?'Past orders':'Active orders')+'</h3><button class="order-refresh" type="button" onclick="refreshGuestOrders()">'+icon('RefreshCw')+' Refresh</button></div><span class="sr-only" id="order-refresh-feedback" role="status"></span>'+(list.length?list.map(placedOrderCard).join(''):'<div class="order-drawer-empty history-empty"><span class="order-empty-mark">'+icon(past?'ReceiptText':'ClipboardList')+'</span><h3>'+(past?'No past orders':'No active orders')+'</h3><p>'+(past?'Served and cancelled orders will appear here.':'Place an order from the menu to follow its progress here.')+'</p>'+(cartCount()&&!past?'<button class="btn ghost" onclick="setOrderDrawerTab(\'cart\')">View cart</button>':'')+'</div>')+lookup+'<p class="drawer-demo-note">Order history and kitchen status are simulated in this browser.</p>'
}
window.addEventListener('storage',event=>{if(event.key==='kathmandu-demo-v4'&&event.newValue){try{const incoming=JSON.parse(event.newValue);if(Array.isArray(incoming.orders))db.orders=incoming.orders;if(incoming.tables)db.tables=incoming.tables}catch{}}else if(event.key===guestOrderKey){guestOrderRefs=readGuestOrderRefs()}else return;if(route!=='admin')syncPlacedDrawer()});
adminNav.splice(1,0,['orders','Table orders','ShoppingBag'],['tables','Tables & seating','LayoutDashboard']);
adminNav.splice(adminNav.findIndex(x=>x[0]==='pages'),0,['testimonials','Testimonials','Quote']);
function adminContent(){switch(adminSection){case 'dashboard':return dashboard();case 'orders':return orderAdmin();case 'tables':return tableAdmin();case 'enquiries':return enquiryAdmin();case 'menu':return menuAdmin();case 'offers':return offerAdmin();case 'catering':case 'parties':return servicesAdmin(adminSection);case 'gallery':return galleryAdmin();case 'testimonials':return testimonialAdmin();case 'pages':return pagesAdmin();case 'users':return usersAdmin();case 'settings':return settingsAdmin();default:return dashboard()}}
function dashboard(){let pending=db.enquiries.filter(x=>x.status==='New').length,newOrders=db.orders.filter(x=>x.status==='New').length;return adminTitle('Restaurant overview','Manage the guest experience, orders and content.',btn('Open website','home','ghost'))+'<div class="admin-cards">'+[['New orders',newOrders,db.orders.length+' total demo orders','ShoppingBag'],['New enquiries',pending,'Awaiting review','Inbox'],['Menu items',db.menu.length,liveMenu().filter(x=>x.available).length+' available','UtensilsCrossed'],['Active offers',activeOffers().length,'Published promotions','TicketPercent']].map(x=>'<div class="stat"><div class="stat-top"><small>'+x[0]+'</small><span class="stat-icon">'+icon(x[3])+'</span></div><strong>'+x[1]+'</strong><span>'+esc(x[2])+'</span></div>').join('')+'</div><div class="admin-cols">'+panel('Recent table orders',table(['Reference','Table','Total','Status'],db.orders.slice(0,5).map(o=>['<button class="text-btn" onclick="orderDetail(\''+o.id+'\')">'+esc(o.id)+'</button>',esc(orderTableLabel(o)),money(o.total),orderStatus(o.status)])),btn('View orders','admin/orders','small ghost'))+panel('Recent enquiries',table(['Reference','Guest','Type','Status'],db.enquiries.slice(0,5).map(x=>['<button class="text-btn" onclick="enquiryDetail(\''+x.id+'\')">'+esc(x.id)+'</button>',esc(x.name),esc(x.type),statusPill(x.status)])),btn('View inbox','admin/enquiries','small ghost'))+'</div>'+panel('Manage website content','<div class="panel-body"><div class="admin-grid">'+[['menu','Menu management','Edit menu dishes, prices and availability','UtensilsCrossed'],['offers','Offers & promotions','Schedule and publish promotions','TicketPercent'],['testimonials','Testimonials','Edit and publish guest feedback examples','Quote'],['gallery','Gallery','Manage photos and captions','Images'],['catering','Catering','Edit sample menus and service information','ConciergeBell'],['parties','Parties & events','Update event options and arrangements','CalendarDays'],['pages','Pages & SEO','Edit banners and search metadata','FileText']].map(x=>'<a class="service-tile" href="#admin/'+x[0]+'"><div class="module-icon">'+icon(x[3])+'</div><h3 style="font-family:var(--sans);font-size:16px">'+x[1]+'</h3><p>'+x[2]+'</p><span class="text-btn" style="display:inline-block;margin-top:10px">Manage</span></a>').join('')+'</div></div>')+'<div class="note">Front-end prototype. Orders, enquiries and content changes are local to this browser. No authentication, actual kitchen integration, payment processing or email is connected.</div>'}
function orderStatus(s){return orderStateText(s,s)}
function filteredOrders(){return db.orders.filter(o=>(orderFilter==='All'||o.status===orderFilter)&&[o.id,orderTableLabel(o),o.status].join(' ').toLowerCase().includes(orderSearch.toLowerCase()))}
function orderTable(){return table(['Order reference','Table','Items','Total','Status','Action'],filteredOrders().map(o=>['<strong>'+esc(o.id)+'</strong><span class="sub">'+new Date(o.received).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</span>','<strong>'+esc(orderTableLabel(o))+'</strong>',o.items.reduce((n,i)=>n+i.quantity,0),money(o.total),orderStatus(o.status),tiny('View',"orderDetail('"+o.id+"')")]))}
function orderAdmin(){let newN=db.orders.filter(o=>o.status==='New').length,active=db.orders.filter(o=>['Accepted','Preparing','Ready'].includes(o.status)).length;return adminTitle('Table orders','Review dine-in orders, assign tables when needed and manage kitchen preparation.',action('Export CSV','exportOrders()','ghost'))+'<div class="admin-cards">'+[['New orders',newN,'Awaiting acceptance','Inbox'],['In progress',active,'Accepted, preparing or ready','PackageCheck'],['Served',db.orders.filter(o=>o.status==='Served').length,'Served table orders','CircleCheck'],['Demo order value',money(db.orders.filter(o=>o.status!=='Cancelled').reduce((n,o)=>n+o.total,0)),'Excludes cancelled orders','ReceiptText']].map(x=>'<div class="stat"><div class="stat-top"><small>'+x[0]+'</small><span class="stat-icon">'+icon(x[3])+'</span></div><strong class="order-stat">'+x[1]+'</strong><span>'+x[2]+'</span></div>').join('')+'</div>'+panel('Order queue','<div class="panel-body filterbar" style="margin:0"><div class="tabs">'+['All',...orderStages].map(t=>'<button class="tab '+(orderFilter===t?'active':'')+'" onclick="orderFilter=\''+t+'\';render()">'+t+'</button>').join('')+'</div><div class="search">'+icon('Search')+'<input aria-label="Search orders" placeholder="Search table or reference" value="'+esc(orderSearch)+'" oninput="orderSearch=this.value;document.getElementById(\'order-table\').innerHTML=orderTable()"></div></div><div id="order-table">'+orderTable()+'</div>')+(db.orders.length?'':'<div class="note">No orders yet. Place a demo food order on the public menu to see it appear here.</div>')}
function orderDetail(i){let o=db.orders.find(x=>x.id===i);if(!o)return;modal('<div class="modal-body"><div class="eyebrow">Dine-in order · '+esc(orderTableLabel(o))+'</div><h2>'+esc(o.id)+'</h2><p>'+orderStatus(o.status)+' &nbsp; '+new Date(o.received).toLocaleString()+'</p><div class="divider"></div><h3>Table details</h3><div class="grid two order-guest-data">'+[['Table',orderTableLabel(o)],['Kitchen instructions',o.note||'None']].filter(x=>x[1]).map(([k,v])=>'<div><span class="sub">'+k+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div><div class="divider"></div><h3>Order items</h3><div class="checkout-items">'+o.items.map(m=>'<div><img src="'+imgURL(m.image)+'" alt=""><span><b>'+esc(m.name)+'</b><small>Qty '+m.quantity+(m.note?' · '+esc(m.note):'')+'</small></span><strong>'+money(m.price*m.quantity)+'</strong></div>').join('')+'</div><div class="cost-lines"><div><span>Subtotal</span><strong>'+money(o.subtotal)+'</strong></div><div><span>Discount'+(o.promo?' ('+esc(o.promo)+')':'')+'</span><strong>'+money(o.discount)+'</strong></div><div class="cost-total"><span>Total</span><strong>'+money(o.total)+'</strong></div></div><div class="divider"></div><form onsubmit="updateOrder(event,\''+o.id+'\')"><label class="field"><span>Assign table (optional)</span><select name="table"><option value="">Not assigned</option>'+tableNumbers.map(t=>'<option value="'+t+'" '+(t===o.table?'selected':'')+'>Table '+t+' · '+getTableStatus(t)+'</option>').join('')+'</select></label>'+field('Status','status','select',true,o.status,orderStages)+field('Staff note','staffNote','textarea',false,o.staffNote||'')+'<button class="btn" style="margin-top:16px">Save order status</button></form></div>')}
function updateOrder(e,i){e.preventDefault();let o=db.orders.find(x=>x.id===i);if(!o)return;const changes=Object.fromEntries(new FormData(e.target));changes.table=tableNumbers.includes(changes.table)?changes.table:'';Object.assign(o,changes);if(o.table&&orderIsActive(o))db.tables[o.table].status='Occupied';o.updatedAt=new Date().toISOString();save();closeModal();render();toast('Order status and table saved.')}
function exportOrders(){let f=['id','table','note','subtotal','discount','total','promo','status','received','staffNote'],q=v=>'"'+String(v??'').replace(/^[=+@-]/,"'$&").replace(/"/g,'""')+'"';let csv=f.join(',')+',items\n'+filteredOrders().map(o=>f.map(k=>q(o[k])).concat(q(o.items.map(x=>x.quantity+' × '+x.name).join('; '))).join(',')).join('\n');let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));a.download='demo-table-orders.csv';a.click();URL.revokeObjectURL(a.href);toast('Order export prepared.')}
function testimonialAdmin(){return adminTitle('Testimonials','Manage illustrative guest feedback. Replace sample wording with verified client-approved reviews.',action('Add testimonial','editTestimonial()'))+panel('Guest testimonials',table(['Quote','Attribution','Status','Actions'],db.testimonials.map(t=>['<div style="max-width:420px">'+esc(t.quote)+'</div>','<strong>'+esc(t.name)+'</strong><span class="sub">'+esc(t.context)+'</span>',statusPill(t.published?'Published':'Draft'),'<div class="row-actions">'+tiny('Edit',"editTestimonial('"+t.id+"')")+tiny(t.published?'Unpublish':'Publish',"toggleRecord('testimonials','"+t.id+"','published')")+delBtn('testimonials',t.id)+'</div>'])))+'<div class="note">Do not present the example testimonials as real reviews. Publication content should be checked by the client.</div>'}
function editTestimonial(i=''){let t=db.testimonials.find(x=>x.id===i)||{};modal('<div class="modal-body"><h2>'+(i?'Edit':'Add')+' testimonial</h2><p>Use sample content only until the restaurant approves genuine guest feedback.</p><form onsubmit="saveTestimonial(event,\''+i+'\')"><div class="form-grid"><div class="full">'+editorField('Guest feedback','quote',t.quote||'','textarea')+'</div>'+editorField('Attribution','name',t.name||'')+editorField('Context / label','context',t.context||'Sample guest testimonial')+checkbox('Published','published',t.published??true)+'</div><button class="btn" type="submit">Save testimonial</button></form></div>')}
function saveTestimonial(e,i){e.preventDefault();let d=Object.fromEntries(new FormData(e.target));d.published=!!d.published;if(i)Object.assign(db.testimonials.find(x=>x.id===i),d);else db.testimonials.push({id:id(),...d});save();closeModal();render();toast('Testimonial saved.')}
function offerAdmin(){return adminTitle('Offers & promotions','Create, schedule and deactivate promotions. Manage table-order promo codes and dining offers.',action('Add promotion',"editRecord('offers')"))+panel('Promotion schedule',table(['Offer','Dates','Discount / price','Status','Actions'],db.offers.map(x=>[thumb(x.image,x.title,x.code?'Dine-in code: '+x.code:'Dining offer'),dateLabel(x.start)+' – '+dateLabel(x.end),x.code?esc(x.discount)+' <span class="sub">'+esc(x.code)+'</span>':money(x.price)+' <span class="sub">'+esc(x.discount)+'</span>',statusPill(offerStatus(x)),'<div class="row-actions">'+tiny(x.published?'Deactivate':'Publish',"toggleRecord('offers','"+x.id+"','published')")+editBtn('offers',x.id)+delBtn('offers',x.id)+'</div>'])))+'<div class="note">Active table-order promo codes apply to the food subtotal only. Promotions respect the configured start and end dates.</div>'}
function syncHeaderGlass(){
 const header=document.querySelector('.floating-header');if(!header)return;
 // Use a narrow hysteresis band to avoid rapid state flips near the top.
 const scrolled=header.classList.contains('is-scrolled');
 header.classList.toggle('is-scrolled',scrolled?window.scrollY>12:window.scrollY>24);
 // Continue the warm glass treatment over the cover and the dark editorial
 // story, and let it become light on lighter content.
 const bar=header.querySelector('.header-row')?.getBoundingClientRect()||header.getBoundingClientRect();
 const darkSurface=[...document.querySelectorAll('.cinematic-hero,.story-v3')].some(el=>{
  const rect=el.getBoundingClientRect();return rect.top<=bar.top&&rect.bottom>=bar.bottom;
 });
 header.classList.toggle('is-over-hero',darkSurface);
}
let headerFrame=0;
function scheduleHeaderGlass(){
 if(headerFrame)return;
 headerFrame=requestAnimationFrame(()=>{headerFrame=0;syncHeaderGlass()});
}
window.addEventListener('resize',scheduleHeaderGlass,{passive:true});
window.addEventListener('scroll',scheduleHeaderGlass,{passive:true});
// The editorial sections stay stationary while scrolling. The hero is the
// single moving visual element; no delayed reveals move visible content.
function initMotion(){}
let heroTimer=0,heroTransitionTimer=0,heroIndex=0,heroPaused=false,heroBusy=false,heroQueued=null,heroGeneration=0;
const HERO_HOLD_MS=7500,HERO_FADE_MS=1150;
function scheduleHero(){
 clearTimeout(heroTimer);
 if(heroPaused||heroBusy||route!=='home'||document.querySelectorAll('.hero-slide').length<2)return;
 heroTimer=setTimeout(()=>{
  const hero=$('.cinematic-hero');
  if(hero&&!document.hidden&&hero.getBoundingClientRect().bottom>0)selectHeroSlide(heroIndex+1);else scheduleHero();
 },HERO_HOLD_MS);
}
async function selectHeroSlide(index,manual=false){
 const slides=[...document.querySelectorAll('.hero-slide')];if(slides.length<2)return;
 const nextIndex=(index+slides.length)%slides.length;
 if(heroBusy){if(manual)heroQueued=nextIndex;return}
 if(nextIndex===heroIndex){scheduleHero();return}
 clearTimeout(heroTimer);heroBusy=true;
 const generation=heroGeneration,old=slides[heroIndex],next=slides[nextIndex],img=next.querySelector('img');
 // Decode the upcoming photo before touching the current visible layer.
 try{if(img?.decode)await img.decode()}catch{}
 if(generation!==heroGeneration||!next.isConnected)return;
 if(!img?.complete||!img.naturalWidth){heroBusy=false;heroQueued=null;scheduleHero();return}
 const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
 // Keep the outgoing photo fully opaque below the incoming one, avoiding
 // the brightness dip and double-image jump of simultaneous opacity fades.
 old.classList.remove('active');old.classList.add('leaving');old.setAttribute('aria-hidden','true');
 next.classList.add('active');next.setAttribute('aria-hidden','false');heroIndex=nextIndex;
 document.querySelectorAll('[data-hero-slide]').forEach((button,i)=>button.setAttribute('aria-pressed',String(i===heroIndex)));
 const finish=()=>{
  if(generation!==heroGeneration)return;
  old.classList.remove('leaving');heroBusy=false;
  const queued=heroQueued;heroQueued=null;
  if(queued!==null&&queued!==heroIndex)selectHeroSlide(queued,true);else scheduleHero();
 };
 if(reduce)finish();else heroTransitionTimer=setTimeout(finish,HERO_FADE_MS+80);
}
function resetHero(){
 clearTimeout(heroTimer);clearTimeout(heroTransitionTimer);heroGeneration++;
 heroIndex=0;heroBusy=false;heroQueued=null;
}
function updateHeroPlayback(){
 const button=$('.hero-playback');if(button){button.setAttribute('aria-label',heroPaused?'Play slideshow':'Pause slideshow');button.innerHTML=icon(heroPaused?'Play':'Pause')}
}
function toggleHeroPlayback(){heroPaused=!heroPaused;updateHeroPlayback();scheduleHero()}
function initHero(){
 resetHero();heroPaused=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(route!=='home')return;
 updateHeroPlayback();scheduleHero();
}
function render(){resetHero();let isAdmin=route==='admin';document.body.dataset.mode=isAdmin?'admin':'public';document.body.dataset.route=route;document.title=isAdmin?'The Kathmandu | CMS':db.pages[route]?.seo||'The Kathmandu Restaurant & Bar';document.querySelector('meta[name=description]').content=isAdmin?'Restaurant content management prototype':db.pages[route]?.meta||defaults.pages.home.meta;if(isAdmin){$('#app').innerHTML=admin();hideOfferPopup(false);return}let page=({home,menu:menuPage,offers:offersPage,catering:()=>servicePage('catering'),parties:()=>servicePage('parties'),ambience:galleryPage,about:aboutPage,reserve:reservePage,contact:contactPage})[route]||home;$('#app').innerHTML=guestHeader3()+'<main id="content">'+page()+'</main>'+footer3();if(route==='menu')renderMenuItems();if(route==='reserve')syncReservationPlan();syncHeaderGlass();initMotion();initHero();}
function navigate(){closeModal();hideOfferPopup(false);let parts=location.hash.slice(1).split('/'),old=route;route=parts[0]||'home';const legacyOrderRoute=['track','checkout'].includes(route)?route:'';if(legacyOrderRoute){route='menu';history.replaceState(null,'',location.pathname+location.search+'#menu')}if(route==='menu'&&parts[1]==='table'&&tableNumbers.includes(parts[2]))setDiningTable(parts[2]);if(route==='admin'){let prev=adminSection;adminSection=adminNav.some(x=>x[0]===parts[1])?parts[1]:'dashboard';if(prev!==adminSection){adminFilter='All';adminSearch='';orderFilter='All';orderSearch=''}}else if(!db.pages[route])route='home';if(route!==old&&route==='menu'){menuFilter='all';menuSearch=''}if(route==='menu'&&old!=='menu'&&!pendingTablePicker)tablePickerOpen.menu=false;
 render();window.scrollTo({top:0,behavior:'instant'});if(route==='menu'&&pendingTablePicker){pendingTablePicker=false;requestAnimationFrame(()=>focusTablePicker('menu'))}scheduleOffer();if(legacyOrderRoute)openCart(legacyOrderRoute==='checkout'?'cart':activeGuestCount()?'active':ownOrders().length?'past':'active')}
navigate();
