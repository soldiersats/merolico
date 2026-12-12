import { useCallback, useEffect, useMemo, useState } from "react";
import { Search, Plus, MapPin, Heart, MessageCircle, SlidersHorizontal, Menu, X, Camera, UserRound, ArrowUpRight, RefreshCw } from "lucide-react";
import { isSupabaseConfigured, supabase } from "./lib/supabase";

type Listing = {
  id: string;
  user_id: string;
  title: string;
  description: string | null;
  price: number | null;
  currency: string;
  category: string | null;
  item_condition: string | null;
  location: string | null;
  city: string | null;
  country: string | null;
  created_at: string;
  seller: string;
  avatarUrl: string | null;
  imageUrl: string | null;
};

const categories = ["Todo", "Tecnología", "Hogar", "Moda", "Vehículos", "Deportes", "Otros"];
const tones = ["lavender", "sand", "blue", "mint", "peach", "slate"];

function timeAgo(value: string) {
  const minutes = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 60000));
  if (minutes < 1) return "Ahora";
  if (minutes < 60) return `Hace ${minutes} min`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `Hace ${hours} h`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `Hace ${days} d` : new Date(value).toLocaleDateString("es");
}

function money(price: number | null, currency: string) {
  if (price === null) return "Consultar";
  try {
    return new Intl.NumberFormat("es", { style: "currency", currency: currency || "USD", maximumFractionDigits: 2 }).format(price);
  } catch {
    return `${price} ${currency || "USD"}`;
  }
}

export default function App() {
  const [activeCategory, setActiveCategory] = useState("Todo");
  const [search, setSearch] = useState("");
  const [showPublish, setShowPublish] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [liked, setLiked] = useState<string[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadListings = useCallback(async () => {
    if (!supabase) {
      setError("Falta configurar la conexión con Supabase.");
      setLoading(false);
      return;
    }
    setLoading(true);
    setError("");
    const { data: rows, error: listingsError } = await supabase
      .from("listings")
      .select("id,user_id,title,description,price,currency,category,item_condition,location,city,country,created_at")
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(60);

    if (listingsError) {
      setError("No se pudieron cargar las publicaciones. " + listingsError.message);
      setListings([]);
      setLoading(false);
      return;
    }

    const source = rows ?? [];
    if (source.length === 0) {
      setListings([]);
      setLoading(false);
      return;
    }

    const userIds = [...new Set(source.map((item) => item.user_id))];
    const listingIds = source.map((item) => item.id);
    const [{ data: profiles }, { data: media }] = await Promise.all([
      supabase.from("profiles").select("id,username,full_name,avatar_url").in("id", userIds),
      supabase.from("listing_media").select("listing_id,storage_path,media_type,sort_order").in("listing_id", listingIds).eq("media_type", "image").order("sort_order", { ascending: true }),
    ]);

    const profileMap = new Map((profiles ?? []).map((profile) => [profile.id, profile]));
    const mediaMap = new Map<string, string>();
    for (const file of media ?? []) {
      if (!mediaMap.has(file.listing_id)) {
        const { data } = supabase.storage.from("merolico-media").getPublicUrl(file.storage_path);
        mediaMap.set(file.listing_id, data.publicUrl);
      }
    }

    setListings(source.map((item, index) => {
      const profile = profileMap.get(item.user_id);
      return {
        ...item,
        seller: profile?.full_name || (profile?.username ? `@${profile.username}` : "Usuario de Merolico"),
        avatarUrl: profile?.avatar_url ?? null,
        imageUrl: mediaMap.get(item.id) ?? null,
      };
    }));
    setLoading(false);
  }, []);

  useEffect(() => {
    void loadListings();
    if (!supabase) return;
    const channel = supabase
      .channel("public-listings-feed")
      .on("postgres_changes", { event: "*", schema: "public", table: "listings" }, () => void loadListings())
      .on("postgres_changes", { event: "*", schema: "public", table: "listing_media" }, () => void loadListings())
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [loadListings]);

  const filteredListings = useMemo(() => listings.filter((item) => {
    const matchesCategory = activeCategory === "Todo" || item.category?.toLowerCase() === activeCategory.toLowerCase();
    const query = search.trim().toLowerCase();
    const haystack = [item.title, item.description ?? "", item.location ?? "", item.city ?? "", item.country ?? "", item.category ?? ""].join(" ").toLowerCase();
    return matchesCategory && (!query || haystack.includes(query));
  }), [activeCategory, listings, search]);

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#" aria-label="Merolico inicio"><span className="brand-mark">M</span><span>merolico<span className="brand-dot">.</span><small>Compra, vende y descubre.</small></span></a>
        <div className="search-wrap"><Search size={18}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="¿Qué estás buscando?" aria-label="Buscar publicaciones"/><button className="filter-button" aria-label="Filtros"><SlidersHorizontal size={17}/></button></div>
        <nav className={mobileMenu ? "nav-links open" : "nav-links"}><a className="nav-active" href="#feed">Explorar</a><a href="#how">Cómo funciona</a><button className="login-button" onClick={() => alert("El inicio de sesión se activa en la siguiente fase.")}><UserRound size={17}/> Entrar</button></nav>
        <button className="mobile-menu" onClick={() => setMobileMenu(!mobileMenu)} aria-label="Abrir menú">{mobileMenu ? <X/> : <Menu/>}</button>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy"><span className="eyebrow"><span className="pulse"/> EL MERCADO DE TODOS</span><h1>Lo que buscas.<br/><em>Alguien lo vende.</em></h1><p>Descubre cosas increíbles cerca de ti. Publica lo que ya no necesitas y encuentra tu próxima oportunidad.</p><div className="hero-actions"><button className="primary-button" onClick={() => setShowPublish(true)}><Plus size={18}/> Publicar gratis</button><a className="text-link" href="#feed">Explorar publicaciones <ArrowUpRight size={16}/></a></div></div>
          <div className="hero-art"><div className="art-circle circle-one"/><div className="art-circle circle-two"/><div className="floating-card card-top"><span>✨</span><div><b>Nuevas oportunidades</b><small>Todos los días</small></div></div><div className="market-illustration"><div className="market-bag">🛍️</div><div className="market-box">📦</div><div className="market-plant">🌿</div></div><div className="floating-card card-bottom"><span className="online-dot"/><div><b>Tu comunidad vende</b><small>Personas reales, cosas reales</small></div></div></div>
        </section>

        <section className="feed-section" id="feed">
          <div className="section-heading"><div><span className="eyebrow">EL MERCADO ESTÁ VIVO</span><h2>Recién publicado<span>.</span></h2><p>Lo último que la comunidad está ofreciendo.</p></div><div className="feed-tools"><span className="sort-label"><span className="online-dot"/> Ordenado por fecha</span><button className="refresh-button" onClick={() => void loadListings()} disabled={loading} aria-label="Actualizar publicaciones"><RefreshCw size={15}/> Actualizar</button></div></div>
          <div className="category-row">{categories.map((category) => <button key={category} className={activeCategory === category ? "category-chip selected" : "category-chip"} onClick={() => setActiveCategory(category)}>{category}</button>)}</div>
          {loading && <div className="empty-state">Cargando las publicaciones más recientes…</div>}
          {!loading && error && <div className="empty-state error-state">{error}<button className="retry-button" onClick={() => void loadListings()}>Reintentar</button></div>}
          {!loading && !error && <div className="listing-grid">{filteredListings.map((item, index) => <article className="listing-card" key={item.id}>
            <div className={`listing-image ${tones[index % tones.length]}`}>{item.imageUrl ? <img className="listing-photo" src={item.imageUrl} alt={item.title}/> : <span className="listing-emoji">📦</span>}<button className={liked.includes(item.id) ? "like-button liked" : "like-button"} onClick={() => setLiked((old) => old.includes(item.id) ? old.filter((id) => id !== item.id) : [...old, item.id])} aria-label="Guardar publicación"><Heart size={18} fill={liked.includes(item.id) ? "currentColor" : "none"}/></button><span className="fresh-tag">Publicado</span></div>
            <div className="listing-info"><div className="listing-meta"><span>{item.category || "Otros"}</span><span>{timeAgo(item.created_at)}</span></div><h3>{item.title}</h3><strong className="price">{money(item.price, item.currency)}</strong>{item.description && <p className="listing-description">{item.description}</p>}<div className="seller-row"><span className="avatar">{item.avatarUrl ? <img src={item.avatarUrl} alt=""/> : item.seller.slice(0, 1).toUpperCase()}</span><span>{item.seller}</span><span className="location"><MapPin size={13}/>{item.city || item.location || item.country || "Ubicación no indicada"}</span></div><button className="contact-button" onClick={() => alert("La mensajería se habilitará al activar las cuentas.")}><MessageCircle size={16}/> Contactar</button></div>
          </article>)}</div>}
          {!loading && !error && filteredListings.length === 0 && <div className="empty-state">{listings.length === 0 ? "Todavía no hay publicaciones. ¡Sé la primera persona en publicar!" : "No encontramos publicaciones. Prueba otra búsqueda o categoría."}</div>}
        </section>

        <section className="join-banner" id="how"><div><span className="eyebrow">TU ESPACIO, TUS REGLAS</span><h2>Todos tenemos algo<br/>que ofrecer.</h2><p>No necesitas una tienda ni un negocio. Solo algo que quieras vender.</p></div><button className="light-button" onClick={() => setShowPublish(true)}><Plus size={18}/> Empieza a publicar</button><span className="banner-spark">✳</span></section>
      </main>

      <footer><a className="brand footer-brand" href="#"><span className="brand-mark">M</span><span>merolico<span className="brand-dot">.</span><small>Compra, vende y descubre.</small></span></a><span>Un mercado abierto para todos.</span><span>© 2026 Merolico</span></footer>

      {showPublish && <div className="modal-backdrop" onClick={() => setShowPublish(false)}><div className="publish-modal" onClick={(e) => e.stopPropagation()}><button className="modal-close" onClick={() => setShowPublish(false)} aria-label="Cerrar"><X/></button><span className="eyebrow">COMPARTE CON LA COMUNIDAD</span><h2>Publica algo para vender</h2><p>La publicación estará disponible al activar tu cuenta. El feed ya consulta los anuncios reales de Merolico.</p><div className="upload-placeholder"><Camera size={25}/><span>Fotos del producto</span><small>Podrás añadir varias imágenes</small></div><label>Nombre del producto<input placeholder="Ej. Bicicleta en buen estado" disabled/></label><label>Precio<input placeholder="0.00" disabled/></label><label>Descripción<textarea placeholder="Cuéntale a la comunidad sobre lo que vendes..." disabled/></label><button className="primary-button full-button" disabled>Próximamente: publicar</button></div></div>}
      <div className="connection-note">{isSupabaseConfigured ? "Conectado a Supabase · feed en vivo" : "Falta configurar las variables de Supabase"}</div>
    </div>
  );
}