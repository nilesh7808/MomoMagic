import { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUpRight, Check, ChefHat, ChevronDown, Clock3, Heart, MapPin, Menu as MenuIcon, Minus, Plus, Search, ShoppingBag, Smile, Soup, Sparkles, X } from 'lucide-react';

const menuItems = [
  { id: 1, name: 'Classic Chicken', desc: 'Juicy chicken, ginger, spring onion', price: 189, category: 'Momos', tag: 'BESTSELLER', veg: false, image: 'photo-1625220194771-7eb29f663a97' },
  { id: 2, name: 'Chilli Paneer', desc: 'Crispy paneer, tossed in chilli glaze', price: 199, category: 'Momos', tag: 'A LITTLE HEAT', veg: true, image: 'photo-1563245372-f21724e3856d' },
  { id: 3, name: 'Jhol Momo Bowl', desc: 'Steamy dumplings in a tangy sesame broth', price: 249, category: 'Bowls', tag: 'COZY PICK', veg: false, image: 'photo-1547592180-85f173990554' },
  { id: 4, name: 'Crispy Corn', desc: 'Golden sweet corn, chilli & lime', price: 149, category: 'Small plates', tag: 'CRUNCH TIME', veg: true, image: 'photo-1601050690597-df0568f70950' },
  { id: 5, name: 'Tandoori Chicken', desc: 'Smoky, charred, with minty mayo', price: 229, category: 'Momos', tag: 'FAN FAVOURITE', veg: false, image: 'photo-1625220194771-7eb29f663a97' },
  { id: 6, name: 'Veggie Delight', desc: 'A garden of veggies, wrapped with love', price: 169, category: 'Momos', tag: 'PLANT POWER', veg: true, image: 'photo-1563245372-f21724e3856d' },
  { id: 7, name: 'Chilli Garlic Noodles', desc: 'Wok-tossed noodles, a proper kick', price: 219, category: 'Bowls', tag: 'SPICE LEVEL: FUN', veg: true, image: 'photo-1569718212165-3a8278d5f624' },
  { id: 8, name: 'Mango Lassi', desc: 'Sweet mango, cool yoghurt, sunshine', price: 99, category: 'Drinks', tag: 'COOL DOWN', veg: true, image: 'photo-1553530666-ba11a7da3888' },
];
const cats = ['All the good stuff', 'Momos', 'Bowls', 'Small plates', 'Drinks'];
const photo = (id, width = 900) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${width}&q=85`;
const money = n => `₹${n}`;

function App() {
  const [category, setCategory] = useState(cats[0]);
  const [cart, setCart] = useState({});
  const [query, setQuery] = useState('');
  const [cartOpen, setCartOpen] = useState(false);
  const [checkout, setCheckout] = useState(false);
  const [order, setOrder] = useState(null);
  const [notice, setNotice] = useState('');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [delivery, setDelivery] = useState('Delivery');
  const [loading, setLoading] = useState(false);
  useEffect(() => {
    const onKeyDown = event => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); document.getElementById('menu-search')?.focus(); } };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);
  const itemCount = Object.values(cart).reduce((a, b) => a + b, 0);
  const subtotal = Object.entries(cart).reduce((sum, [id, qty]) => sum + menuItems.find(i => i.id === Number(id)).price * qty, 0);
  const filtered = useMemo(() => menuItems.filter(item => (category === cats[0] || item.category === category) && `${item.name} ${item.desc}`.toLowerCase().includes(query.toLowerCase())), [category, query]);
  const setQty = (id, diff) => setCart(prev => { const next = { ...prev, [id]: Math.max(0, (prev[id] || 0) + diff) }; if (!next[id]) delete next[id]; return next; });

  async function submitOrder(e) {
    e.preventDefault(); setLoading(true);
    const form = new FormData(e.currentTarget);
    const payload = { customerName: form.get('name'), phone: form.get('phone'), address: form.get('address'), fulfillment: delivery, items: Object.entries(cart).map(([id, quantity]) => ({ itemId: Number(id), quantity })) };
    try {
      const response = await fetch('http://localhost:8080/api/orders', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!response.ok) throw new Error('API unavailable');
      const data = await response.json(); setOrder(data);
    } catch {
      setOrder({ orderNumber: `MH${Date.now().toString().slice(-6)}`, total: subtotal + (delivery === 'Delivery' && subtotal < 499 ? 30 : 0) });
      setNotice('Order noted! Connect the Java server to save orders.');
    }
    setCart({}); setLoading(false); setCheckout(false); setCartOpen(false);
  }

  return <div className="site-shell">
    <div className="announcement"><Sparkles size={14} /> Your momo moment is just around the corner <span>•</span> Free delivery over ₹499</div>
    <header className="header">
      <a className="brand" href="#home" aria-label="Momo House home"><span className="brand-mark"><Soup size={24}/></span><span>MOMO<span className="brand-light">HOUSE</span><small>STEAM • DIP • REPEAT</small></span></a>
      <nav className={mobileMenu ? 'nav nav-open' : 'nav'}><a href="#menu" onClick={()=>setMobileMenu(false)}>The menu</a><a href="#story" onClick={()=>setMobileMenu(false)}>Our little story</a><a href="#visit" onClick={()=>setMobileMenu(false)}>Find us</a></nav>
      <div className="header-actions"><button className="icon-button search-open" onClick={()=>document.getElementById('menu-search').focus()} aria-label="Search menu"><Search size={19}/></button><button className="cart-button" onClick={()=>setCartOpen(true)}><ShoppingBag size={18}/><span>Your bag</span><b>{itemCount}</b></button><button className="icon-button mobile-toggle" onClick={()=>setMobileMenu(!mobileMenu)} aria-label="Toggle navigation">{mobileMenu ? <X/> : <MenuIcon/>}</button></div>
    </header>
    <main>
      <section id="home" className="hero">
        <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> LITTLE PARCELS. BIG JOY.</div><h1>Steam.<br/><em>Dip.</em> Repeat.</h1><p>Hand-folded momos, made fresh and served with the kind of chutney you’ll think about tomorrow.</p><div className="hero-cta"><a className="button button-dark" href="#menu">Explore the menu <ArrowRight size={17}/></a><span className="hero-note"><span className="mini-stars">★★★★★</span><br/>Loved by 2,000+ momo people</span></div><div className="hero-bottom"><span><Clock3 size={15}/> Fresh in 25–35 min</span><span><MapPin size={15}/> Delivering near you</span></div></div>
        <div className="hero-art"><div className="hero-image" style={{backgroundImage:`url(${photo('photo-1625220194771-7eb29f663a97',1200)})`}}/><div className="hero-sticker"><span>FOLDED</span><strong>with<br/>love</strong><span>ALWAYS</span></div><div className="image-caption">THE CLASSIC CHICKEN <span>₹189</span></div><div className="hero-scribble">so<br/>good!</div></div>
        <a href="#menu" className="scroll-hint">SCROLL FOR THE GOOD STUFF <ArrowDown size={14}/></a>
      </section>
      <section className="ticker"><span>GOOD FOOD, GOOD MOOD</span><i>✳</i><span>FOLDED FRESH DAILY</span><i>✳</i><span>MADE FOR DIPPING</span><i>✳</i><span>GOOD FOOD, GOOD MOOD</span></section>
      <section id="menu" className="menu-section">
        <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line"/> THE MENU</div><h2>A little bit of <em>everything.</em></h2></div><p>Whether you like it steamed, crispy, saucy or spicy — there’s a happy parcel with your name on it.</p></div>
        <div className="menu-controls"><div className="category-list">{cats.map(c=><button key={c} className={category===c?'category active':'category'} onClick={()=>setCategory(c)}>{c}</button>)}</div><label className="search-box"><Search size={17}/><input id="menu-search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Find your favourite..."/><kbd>⌘ K</kbd></label></div>
        <div className="menu-grid">{filtered.map(item=><article className="menu-card" key={item.id}><div className="card-photo" style={{backgroundImage:`url(${photo(item.image,700)})`}}><span className="item-tag">{item.tag}</span><button className="heart-button" aria-label={`Add ${item.name} to favourites`} onClick={e=>e.currentTarget.classList.toggle('hearted')}><Heart size={17}/></button><span className={item.veg?'veg-dot veg':'veg-dot'} title={item.veg?'Vegetarian':'Non-vegetarian'}>{item.veg?'V':'N'}</span></div><div className="card-content"><div className="card-title"><h3>{item.name}</h3><b>{money(item.price)}</b></div><p>{item.desc}</p><div className="card-bottom"><span className="category-label">{item.category}</span>{cart[item.id] ? <div className="stepper"><button onClick={()=>setQty(item.id,-1)} aria-label="Remove one"><Minus size={14}/></button><b>{cart[item.id]}</b><button onClick={()=>setQty(item.id,1)} aria-label="Add one"><Plus size={14}/></button></div> : <button className="add-button" onClick={()=>setQty(item.id,1)}>Add <Plus size={14}/></button>}</div></div></article>)}</div>
        {filtered.length===0 && <div className="empty-search"><Soup size={30}/><h3>No parcels found</h3><p>Try another search or take a look at all the good stuff.</p><button className="text-button" onClick={()=>{setQuery('');setCategory(cats[0])}}>Show me everything <ArrowRight size={15}/></button></div>}
        <div className="menu-footnote"><span><ChefHat size={17}/> Made fresh when you order</span><span>All prices in INR · Taxes included</span><a href="#menu" onClick={()=>{setCategory(cats[0]);setQuery('')}}>View all items <ArrowUpRight size={14}/></a></div>
      </section>
      <section className="promo"><div className="promo-copy"><div className="eyebrow"><span className="eyebrow-line"/> THE DIP MAKES THE MOMO</div><h2>One bite.<br/><em>Instant</em> happy.</h2><p>Our chutneys are made in-house, every single day. Pick your favourite, then pick another. We won’t tell.</p><a className="button button-light" href="#menu">Find your happy <ArrowRight size={17}/></a></div><div className="promo-art" style={{backgroundImage:`url(${photo('photo-1563245372-f21724e3856d',1000)})`}}><div className="promo-stamp">HAND<br/>FOLDED<br/><span>♥</span><br/>DAILY</div></div></section>
      <section id="story" className="story"><div className="story-icon"><Smile size={27}/></div><div className="story-main"><div className="eyebrow"><span className="eyebrow-line"/> A SMALL NOTE FROM OUR KITCHEN</div><h2>Good things take a<br/><em>little folding.</em></h2></div><p>We started Momo House with one big idea: the best meals feel like a little celebration. So we fold each momo by hand, source the good stuff, and never skimp on the chutney. Pull up a chair — or let us come to you.</p></section>
      <section id="visit" className="visit"><div><div className="eyebrow"><span className="eyebrow-line"/> COME SAY HI</div><h2>Your momo people<br/>are <em>right here.</em></h2></div><div className="visit-card"><div className="visit-row"><MapPin size={20}/><div><b>Find our kitchen</b><span>12, Green Park Market, New Delhi</span></div><ArrowUpRight size={16}/></div><div className="visit-row"><Clock3 size={20}/><div><b>We’re open</b><span>Every day · 12 pm – 10:30 pm</span></div><ChevronDown size={16}/></div><a href="#menu" className="button button-dark">Order something lovely <ArrowRight size={16}/></a></div></section>
    </main>
    <footer><a className="brand footer-brand" href="#home"><span className="brand-mark"><Soup size={22}/></span><span>MOMO<span className="brand-light">HOUSE</span><small>STEAM • DIP • REPEAT</small></span></a><span>Made with a little extra love. © 2026 Momo House</span><div className="footer-links"><a href="#menu">Menu</a><a href="#story">Our story</a><a href="#visit">Contact</a></div></footer>

    {cartOpen && <div className="overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCartOpen(false)}}><aside className="cart-drawer"><div className="drawer-head"><div><div className="eyebrow"><span className="eyebrow-line"/> YOUR ORDER</div><h2>Your happy bag <span>({itemCount})</span></h2></div><button className="icon-button" onClick={()=>setCartOpen(false)} aria-label="Close cart"><X/></button></div>{itemCount ? <><div className="drawer-items">{Object.entries(cart).map(([id,qty])=>{const item=menuItems.find(i=>i.id===Number(id));return <div className="drawer-item" key={id}><div className="drawer-thumb" style={{backgroundImage:`url(${photo(item.image,250)})`}}/><div className="drawer-item-info"><b>{item.name}</b><span>{money(item.price)} each</span><div className="stepper"><button onClick={()=>setQty(item.id,-1)}><Minus size={13}/></button><b>{qty}</b><button onClick={()=>setQty(item.id,1)}><Plus size={13}/></button></div></div><strong>{money(item.price*qty)}</strong></div>})}</div><div className="drawer-bottom"><a href="#menu" onClick={()=>setCartOpen(false)} className="add-more">+ Add a little something</a><div className="subtotal"><span>Subtotal</span><b>{money(subtotal)}</b></div><p className="delivery-note"><Check size={14}/> {subtotal>=499?'You’ve unlocked free delivery!':'Delivery is ₹30 · Free over ₹499'}</p><button className="button button-dark checkout-button" onClick={()=>setCheckout(true)}>Go to checkout <ArrowRight size={17}/></button><span className="secure-note">A good meal is just a few clicks away</span></div></> : <div className="empty-cart"><div className="empty-bowl"><Soup size={42}/></div><h3>Your bag needs a little joy.</h3><p>Add some momos and we’ll get the steamer going.</p><button className="button button-dark" onClick={()=>setCartOpen(false)}>Explore the menu <ArrowRight size={16}/></button></div>}</aside></div>}
    {checkout && <div className="overlay modal-overlay" onMouseDown={e=>{if(e.target===e.currentTarget)setCheckout(false)}}><div className="checkout-modal"><div className="drawer-head"><div><div className="eyebrow"><span className="eyebrow-line"/> ALMOST THERE</div><h2>Let’s get you fed.</h2></div><button className="icon-button" onClick={()=>setCheckout(false)}><X/></button></div><form onSubmit={submitOrder}><div className="fulfillment-toggle">{['Delivery','Pickup'].map(d=><button type="button" key={d} className={delivery===d?'selected':''} onClick={()=>setDelivery(d)}>{d==='Delivery'?<MapPin size={16}/>:<ShoppingBag size={16}/>} {d}</button>)}</div><label className="form-field">Your name<input name="name" required placeholder="e.g. Aanya Sharma"/></label><label className="form-field">Phone number<input name="phone" type="tel" required pattern="[0-9+\- ]{8,16}" placeholder="10-digit number"/></label>{delivery==='Delivery'&&<label className="form-field">Delivery address<textarea name="address" required rows="2" placeholder="House / flat, street, area"/></label>}<div className="checkout-total"><div><span>{itemCount} items · {delivery}</span><b>{money(subtotal+(delivery==='Delivery'&&subtotal<499?30:0))}</b></div><small>{delivery==='Pickup'?'Pickup is free':subtotal>=499?'Free delivery unlocked':'₹30 delivery fee · Free over ₹499'}</small></div><button className="button button-dark checkout-button" disabled={loading}>{loading?'Placing your order…':<>Place my order <ArrowRight size={17}/></>}</button><p className="payment-note">Pay when it arrives · We’ll call to confirm</p></form></div></div>}
    {order && <div className="overlay modal-overlay"><div className="success-modal"><button className="icon-button close-success" onClick={()=>setOrder(null)}><X/></button><div className="success-mark"><Check size={35}/></div><div className="eyebrow"><span className="eyebrow-line"/> ORDER RECEIVED</div><h2>Lovely choice.</h2><p>Your order <b>#{order.orderNumber}</b> is in the kitchen queue. We’ll call you shortly to confirm the details.</p><div className="success-total"><span>Order total</span><b>{money(order.total)}</b></div><button className="button button-dark" onClick={()=>setOrder(null)}>Back to the good stuff <ArrowRight size={16}/></button></div></div>}
    {notice && <div className="toast" onClick={()=>setNotice('')}>{notice}<button><X size={15}/></button></div>}
    <button className="floating-bag" onClick={()=>setCartOpen(true)} aria-label={`Open cart, ${itemCount} items`}><ShoppingBag size={18}/><span>{itemCount}</span></button>
  </div>
}

export default App;
