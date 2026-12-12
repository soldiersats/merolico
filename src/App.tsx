import { useMemo, useState } from "react";
import { Search, Plus, MapPin, Heart, MessageCircle, ShoppingBag, SlidersHorizontal, Menu, X, Camera, UserRound, ArrowUpRight } from "lucide-react";
import { isSupabaseConfigured } from "./lib/supabase";

type Category = "Todo" | "Tecnología" | "Hogar" | "Moda" | "Vehículos" | "Deportes" | "Otros";

const categories: Category[] = ["Todo", "Tecnología", "Hogar", "Moda", "Vehículos", "Deportes", "Otros"];

const demoListings = [
  { id: 1, title: "Auriculares inalámbricos", price: "25", location: "North Bergen", category: "Tecnología", date: "Hace 8 min", seller: "Alex", emoji: "🎧", tone: "lavender" },
  { id: 2, title: "Mesa de centro de madera", price: "45", location: "Union City", category: "Hogar", date: "Hace 21 min", seller: "María", emoji: "🪑", tone: "sand" },
  { id: 3, title: "Zapatillas deportivas", price: "32", location: "Jersey City", category: "Moda", date: "Hace 36 min", seller: "Leo", emoji: "👟", tone: "blue" },
  { id: 4, title: "Bicicleta urbana", price: "90", location: "Guttenberg", category: "Deportes", date: "Hace 1 h", seller: "Dani", emoji: "🚲", tone: "mint" },
  { id: 5, title: "Lámpara decorativa", price: "18", location: "West New York", category: "Hogar", date: "Hace 2 h", seller: "Caro", emoji: "💡", tone: "peach" },
  { id: 6, title: "Teléfono móvil", price: "120", location: "Fairview", category: "Tecnología", date: "Hace 3 h", seller: "Sam", emoji: "📱", tone: "slate" },
];

export default function App() {
  const [activeCategory, setActiveCategory] = useState<Category>("Todo");
  const [search, setSearch] = useState("");
  const [showPublish, setShowPublish] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [liked, setLiked] = useState<number[]>([]);

  const listings = useMemo(() => demoListings.filter((item) => {
    const matchesCategory = activeCategory === "Todo" || item.category === activeCategory;
    const query = search.trim().toLowerCase();
    const matchesSearch = !query || [item.title, item.location, item.category].some((v) => v.toLowerCase().includes(query));
    return matchesCategory && matchesSearch;
  }), [activeCategory, search]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Merolico inicio"><span className="brand-mark">M</span><span>merolico<span className="brand-dot">.</span><small>Compra, vende y descubre.</small></span></a>
        <div className="search-wrap"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="¿Qué estás buscando?" aria-label="Buscar publicaciones"/><button className="filter-button" aria-label="Filtros"><SlidersHorizontal size={17}/></button></div>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}><a className="nav-active" href="#feed">Explorar</a><a href="#how">Cómo funciona</a><button className="login-button" onClick={() => alert("La autenticación se conectará en la siguiente fase.")}><UserRound size={17}/> Entrar</button></nav>
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menú">{mobileMenu ? <X/> : <Menu/>}</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow"><span className="pulse"/> EL MERCADO DE TODOS</span><h1>Lo que buscas.<br/><em>Alguien lo vende.</em></h1><p>Descubre cosas increíbles cerca de ti. Publica lo que ya no necesitas y encuentra tu próxima oportunidad.</p><div className="hero-actions"><button className="primary-button" onClick={() => setShowPublish(true)}><Plus size={18}/> Publicar gratis</button><a className="text-link" href="#feed">Explorar publicaciones <ArrowUpRight size={16}/></a></div></div>
          <div className="hero-art"><div className="art-circle circle-one"/><div className="art-circle circle-two"/><div className="floating-card card-top"><span>✨</span><div><b>Nuevas oportunidades</b><small>Todos los días</small></div></div><div className="market-illustration"><div className="market-bag">🛍️</div><div className="market-box">📦</div><div className="market-plant">🌿</div></div><div className="floating-card card-bottom"><span className="online-dot"/><div><b>Tu comunidad vende</b><small>Personas reales, cosas reales</small></div></div></div>
        </section>

        <section className="feed-section" id="feed"><div className="section-heading"><div><span className="eyebrow">EL MERCADO ESTÁ VIVO</span><h2>Recién publicado<span>.</span></h2><p>Lo último que la comunidad está ofreciendo.</p></div><span className="sort-label"><span className="online-dot"/> Ordenado por fecha</span></div>
          <div className="category-row">{categories.map((category) => <button key={category} className={activeCategory === category ? "category-chip selected" : "category-chip"} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
          <div className="listing-grid">{listings.map((item) => <article className="listing-card" key={item.id}><div className={`listing-image ${item.tone}`}><span className="listing-emoji">{item.emoji}</span><button className={liked.includes(item.id) ? "like-button liked" : "like-button"} onClick={() => setLiked((old) => old.includes(item.id) ? old.filter((id) => id !== item.id) : [...old, item.id])} aria-label="Guardar publicación"><Heart size={18} fill={liked.includes(item.id) ? "currentColor" : "none"}/></button><span className="fresh-tag">Nuevo</span></div><div className="listing-info"><div className="listing-meta"><span>{item.category}</span><span>{item.date}</span></div><h3>{item.title}</h3><strong className="price">${item.price}</strong><div className="seller-row"><span className="avatar">{item.seller[0]}</span><span>{item.seller}</span><span className="location"><MapPin size={13}/>{item.location}</span></div><button className="contact-button" onClick={() => alert("La mensajería estará disponible en la siguiente fase.")}><MessageCircle size={16}/> Contactar</button></div></article>)}</div>
          {listings.length === 0 && <div className="empty-state">No encontramos publicaciones. Prueba otra búsqueda o categoría.</div>}
        </section>

        <section className="join-banner" id="how"><div><span className="eyebrow">TU ESPACIO, TUS REGLAS</span><h2>Todos tenemos algo<br/>que ofrecer.</h2><p>No necesitas una tienda ni un negocio. Solo algo que quieras vender.</p></div><button className="light-button" onClick={() => setShowPublish(true)}><Plus size={18}/> Empieza a publicar</button><span className="banner-spark">✳</span></section>
      </main>

      <footer><a className="brand footer-brand" href="#"><span className="brand-mark">M</span><span>merolico<span className="brand-dot">.</span><small>Compra, vende y descubre.</small></span></a><span>Un mercado abierto para todos.</span><span>© 2026 Merolico</span></footer>

      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><div className="publish-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowPublish(false)} aria-label="Cerrar"><X/></button><span className="eyebrow">COMPARTE CON LA COMUNIDAD</span><h2>Publica algo para vender</h2><p>En la siguiente fase activaremos el formulario conectado a tu cuenta.</p><div className="upload-placeholder"><Camera size={25}/><span>Fotos del producto</span><small>Podrás añadir varias imágenes</small></div><label>Nombre del producto<input placeholder="Ej. Bicicleta en buen estado" disabled/></label><label>Precio<input placeholder="0.00" disabled/></label><label>Descripción<textarea placeholder="Cuéntale a la comunidad sobre lo que vendes..." disabled/></label><button className="primary-button full-button" disabled>Próximamente: publicar</button></div></div>}
      <div className="connection-note">{isSupabaseConfigured ? "Conexión Supabase configurada" : "Vista inicial · falta configurar las variables de Supabase"}</div>
    </div>
  );
}