import { useEffect, useState, type FormEvent } from "react";
import {
  BrowserRouter,
  Link,
  Route,
  Routes,
  useNavigate,
  useParams,
} from "react-router-dom";

interface Artykul {
  id: string;
  tytul: string;
  tresc: string;
}

const STORAGE_KEY = "blog_artykuly";

function useArtykuly() {
  const [artykuly, setArtykuly] = useState<Artykul[]>(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    try {
      return JSON.parse(raw) as Artykul[];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(artykuly));
  }, [artykuly]);

  const dodajArtykul = (tytul: string, tresc: string) => {
    const nowy: Artykul = {
      id: crypto.randomUUID(),
      tytul,
      tresc,
    };
    setArtykuly((prev) => [nowy, ...prev]);
  };

  return { artykuly, dodajArtykul };
}

function StronaGlowna() {
  return (
    <div>
      <h1>Witaj na blogu!</h1>
      <Link to="/blog">Przejdź do bloga</Link>
    </div>
  );
}

function BlogLista({ artykuly }: { artykuly: Artykul[] }) {
  return (
    <div>
      <h2>Artykuły</h2>
      <Link to="/dodaj">+ Dodaj artykuł</Link>
      <ul>
        {artykuly.map((a) => (
          <li key={a.id}>
            <Link to={`/article/${a.id}`}>{a.tytul}</Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function ArtykulWidok({ artykuly }: { artykuly: Artykul[] }) {
  const { id } = useParams();
  const artykul = artykuly.find((a) => a.id === id);

  if (!artykul) {
    return (
      <div>
        <p>Nie znaleziono artykułu.</p>
        <Link to="/blog">Wróć do bloga</Link>
      </div>
    );
  }

  return (
    <div>
      <h2>{artykul.tytul}</h2>
      <p>{artykul.tresc}</p>
      <Link to="/blog">Wróć do listy</Link>
    </div>
  );
}

function DodajArtykul({
  onDodaj,
}: {
  onDodaj: (tytul: string, tresc: string) => void;
}) {
  const [tytul, setTytul] = useState("");
  const [tresc, setTresc] = useState("");
  const navigate = useNavigate();

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!tytul.trim() || !tresc.trim()) return;
    onDodaj(tytul.trim(), tresc.trim());
    navigate("/blog");
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Nowy artykuł</h2>
      <div>
        <input
          type="text"
          placeholder="Tytuł"
          value={tytul}
          onChange={(e) => setTytul(e.target.value)}
        />
      </div>
      <div>
        <textarea
          placeholder="Treść"
          value={tresc}
          onChange={(e) => setTresc(e.target.value)}
        />
      </div>
      <button type="submit">DODAJ</button>
    </form>
  );
}

export function App() {
  const { artykuly, dodajArtykul } = useArtykuly();

  return (
    <BrowserRouter>
      <nav style={{ display: "flex", gap: 12, marginBottom: 16 }}>
        <Link to="/">Start</Link>
        <Link to="/blog">Blog</Link>
        <Link to="/dodaj">Dodaj</Link>
      </nav>
      <Routes>
        <Route path="/" element={<StronaGlowna />} />
        <Route path="/blog" element={<BlogLista artykuly={artykuly} />} />
        <Route
          path="/article/:id"
          element={<ArtykulWidok artykuly={artykuly} />}
        />
        <Route
          path="/dodaj"
          element={<DodajArtykul onDodaj={dodajArtykul} />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
