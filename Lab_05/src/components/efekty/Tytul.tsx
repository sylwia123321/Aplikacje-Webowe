import { useEffect, useState } from "react";

export function Tytul() {
  const [tytul, setTytul] = useState<string>("");

  useEffect(() => {
    if (tytul.trim() !== "") {
      document.title = tytul;
    }
  }, [tytul]);

  return (
    <input
      type="text"
      value={tytul}
      onChange={(e) => setTytul(e.target.value)}
      placeholder="Nowy tytuł strony..."
    />
  );
}
