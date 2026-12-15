"use client";

import { useMemo, useState } from "react";

const categories = [
  { icon: "◈", title: "Digital products", count: "Creative files, guides & more" },
  { icon: "✳", title: "Physical goods", count: "Find something worth keeping" },
  { icon: "⌘", title: "Services", count: "Skills, talent & expertise" },
  { icon: "₿", title: "Bitcoin-friendly", count: "Explore peer-to-peer offers" }
];

const products = [
  { id: 1, title: "Minimal 3D Objects Pack", seller: "Studio North", initials: "SN", price: "R$ 39,90", category: "Digital products", icon: "◉", bg: "#e8e3ff", tag: "DIGITAL" },
  { id: 2, title: "Everyday Canvas Tote", seller: "Ateliê Aurora", initials: "AA", price: "R$ 64,00", category: "Physical goods", icon: "▱", bg: "#f7e5d8", tag: "PHYSICAL" },
  { id: 3, title: "Brand Identity Design", seller: "Mika Creates", initials: "MC", price: "R$ 280,00", category: "Services", icon: "✳", bg: "#dcefe8", tag: "SERVICE" }
];

export default function Home() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("All");
  const [saved, setSaved] = useState<number[]>([]);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesQuery = product.title.toLowerCase().includes(query.toLowerCase()) || product.seller.toLowerCase().includes(query.toLowerCase());
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    return matchesQuery && matchesCategory;
  }), [query, activeCategory]);

  function toggleSaved(id: number) {
    setSaved((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);
  }

  return (
    <main>
      <header className="site-header">
        <div className="container header-inner">
          <a className="brand" href="#" aria-label="Goldanki home"><span className="brand-mark">₿</span>goldanki</a>
          <nav className="nav" aria-label="Main navigation">
            <a href="#categories">Categories</a><a href="#marketplace">Marketplace</a><a href="#how-it-works">How it works</a>
          </nav>
          <div className="header-actions"><a className="text-link" href="#sign-in">Sign in</a><a className="btn" href="#get-started">Get started</a></div>
        </div>
      </header>

      <section className="hero">
        <div className="container">
          <div className="hero-grid">
            <div>
              <div className="eyebrow">A marketplace without borders</div>
              <h1>Buy freely.<br /><span>Sell your way.</span></h1>
              <p className="hero-copy">Discover unique products, digital creations and services. Connect directly with people and make every deal your own.</p>
              <div className="hero-buttons"><a className="btn" href="#marketplace">Explore marketplace <span aria-hidden="true">↗</span></a><a className="text-link" href="#how-it-works">How it works →</a></div>
              <div className="hero-note">A new way to buy and sell.</div>
            </div>
            <div className="hero-art" aria-label="Illustration of a marketplace product card">
              <div className="art-circle" />
              <div className="floating-tag tag-one">✦ YOUR NEXT GREAT FIND</div>
              <div className="art-card"><div className="art-card-top"><span>GOLDANKI SELECT</span><span>01 / 03</span></div><div className="art-product">◈</div><div className="art-card-bottom">Made to be found.</div></div>
              <div className="floating-tag tag-two">₿ PEER-TO-PEER BY DESIGN</div>
            </div>
          </div>
          <form className="search-wrap" onSubmit={(event) => { event.preventDefault(); document.getElementById("marketplace")?.scrollIntoView({ behavior: "smooth" }); }}>
            <span className="search-icon" aria-hidden="true">⌕</span>
            <input aria-label="Search marketplace" placeholder="What are you looking for?" value={query} onChange={(event) => setQuery(event.target.value)} />
            <button className="btn" type="submit">Search</button>
          </form>
        </div>
      </section>

      <section className="section" id="categories">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">Explore your interests</div><h2>One place. Many possibilities.</h2><p>Find what you need, or share what you create.</p></div><a className="view-all" href="#marketplace">Browse all offers ↗</a></div>
          <div className="category-grid">
            {categories.map((category) => <a className="category-card" href="#marketplace" key={category.title} onClick={() => setActiveCategory(category.title === "Digital products" || category.title === "Physical goods" || category.title === "Services" ? category.title : "All")}><div className="category-icon">{category.icon}</div><strong>{category.title}</strong><span>{category.count}</span></a>)}
          </div>
        </div>
      </section>

      <section className="section section-soft" id="marketplace">
        <div className="container">
          <div className="section-heading"><div><div className="eyebrow">The marketplace</div><h2>Discover something good.</h2><p>A small preview of what you can find on Goldanki.</p></div><a className="view-all" href="#get-started">See all listings ↗</a></div>
          <div style={{display:"flex",gap:8,flexWrap:"wrap",marginBottom:22}}>
            {["All","Digital products","Physical goods","Services"].map((category) => <button key={category} onClick={() => setActiveCategory(category)} style={{border:"1px solid "+(activeCategory===category?"#161616":"#e7e7e7"),background:activeCategory===category?"#161616":"#fff",color:activeCategory===category?"#fff":"#555",borderRadius:30,padding:"9px 14px",fontSize:11,fontWeight:700}}>{category}</button>)}
          </div>
          <div className="product-grid">
            {filteredProducts.map((product) => <article className="product-card" key={product.id}><div className="product-image" style={{background:product.bg}}><small>{product.tag}</small><span>{product.icon}</span></div><div className="product-info"><div className="seller"><span className="avatar">{product.initials}</span>{product.seller}</div><h3>{product.title}</h3><div className="product-bottom"><div className="price">{product.price} <small>BRL</small></div><button className="heart" aria-label={saved.includes(product.id)?"Remove from favorites":"Save to favorites"} onClick={() => toggleSaved(product.id)} style={{color:saved.includes(product.id)?"#d83a52":"#161616"}}>{saved.includes(product.id)?"♥":"♡"}</button></div></div></article>)}
            {filteredProducts.length===0 && <p style={{color:"#777",fontSize:13}}>No listings match your search. Try another term.</p>}
          </div>
        </div>
      </section>

      <section className="section" id="how-it-works">
        <div className="container">
          <div className="trust-strip">
            <div className="trust-item"><div className="trust-icon">↗</div><div><strong>Connect directly</strong><span>Talk to sellers your way.</span></div></div>
            <div className="trust-item"><div className="trust-icon">₿</div><div><strong>Payment freedom</strong><span>Choose a method agreed with the seller.</span></div></div>
            <div className="trust-item"><div className="trust-icon">◎</div><div><strong>Your deal, your choice</strong><span>Buy and sell peer-to-peer.</span></div></div>
          </div>
          <div style={{marginTop:58}} className="cta" id="get-started"><div><h2>Have something to share?</h2><p>Bring your products, ideas and services to Goldanki.</p></div><a className="btn" href="#sign-in">Start selling <span aria-hidden="true">↗</span></a></div>
        </div>
      </section>

      <footer className="site-footer" id="sign-in"><div className="container footer-inner"><a className="brand" href="#"><span className="brand-mark">₿</span>goldanki</a><span>Defiatize. A new way to buy and sell.</span><div className="footer-links"><a href="#categories">Explore</a><a href="#how-it-works">About</a><a href="mailto:hello@goldanki.com">Contact</a></div></div></footer>
    </main>
  );
}