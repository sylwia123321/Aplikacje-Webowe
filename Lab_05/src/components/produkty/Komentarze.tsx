import { useEffect, useState } from "react";
import { Komentarz, type KomentarzProps } from "./Komentarz";

interface DummyJsonResponse {
  comments: KomentarzProps[];
}

export function Komentarze() {
  const [komentarze, setKomentarze] = useState<KomentarzProps[]>([]);
  const [ladowanie, setLadowanie] = useState<boolean>(true);
  const [blad, setBlad] = useState<string | null>(null);

  useEffect(() => {
    fetch("https://dummyjson.com/comments")
      .then((res) => {
        if (!res.ok) throw new Error("Błąd pobierania komentarzy");
        return res.json() as Promise<DummyJsonResponse>;
      })
      .then((data) => {
        setKomentarze(data.comments);
        setLadowanie(false);
      })
      .catch((err: Error) => {
        setBlad(err.message);
        setLadowanie(false);
      });
  }, []);

  if (ladowanie) return <div>Ładowanie komentarzy...</div>;
  if (blad) return <div>Błąd: {blad}</div>;

  return (
    <div>
      {komentarze.map((k) => (
        <Komentarz key={k.id} {...k} />
      ))}
    </div>
  );
}
