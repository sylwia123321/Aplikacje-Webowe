import { useState } from "react";
import { Koszyk } from "./components/koszyk/Koszyk";
import { NowyKoszyk } from "./components/koszyk/NowyKoszyk";
import { Licznik } from "./components/liczniki/Licznik";
import { NowyLicznik } from "./components/liczniki/NowyLicznik";
import { Formularz } from "./components/formularze/Formularz";
import { Haslo } from "./components/formularze/Haslo";
import { Logowanie } from "./components/formularze/Logowanie";
import { Ternary } from "./components/inne/Ternary";
import { Aktualizacja } from "./components/inne/Aktualizacja";
import { Studenci } from "./components/studenci/Studenci";
import { StudentManager } from "./components/studenci/StudentManager";
import { Licznik as LicznikEfekt } from "./components/efekty/Licznik";
import { Tytul } from "./components/efekty/Tytul";
import { Odliczanie } from "./components/efekty/Odliczanie";
import { Komentarze } from "./components/produkty/Komentarze";

const views = {
  Koszyk: <Koszyk />,
  NowyKoszyk: <NowyKoszyk />,
  Licznik: <Licznik />,
  NowyLicznik: <NowyLicznik />,
  Formularz: <Formularz />,
  Haslo: <Haslo />,
  Logowanie: <Logowanie />,
  Ternary: <Ternary />,
  Aktualizacja: <Aktualizacja />,
  Studenci: <Studenci />,
  StudentManager: <StudentManager />,
  LicznikEfekt: <LicznikEfekt />,
  Tytul: <Tytul />,
  Odliczanie: <Odliczanie />,
  Komentarze: <Komentarze />,
} as const;

export function App() {
  const [aktywny, setAktywny] = useState<keyof typeof views>("Koszyk");

  return (
    <div style={{ padding: 24, fontFamily: "sans-serif" }}>
      <div
        style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}
      >
        {(Object.keys(views) as (keyof typeof views)[]).map((nazwa) => (
          <button key={nazwa} onClick={() => setAktywny(nazwa)}>
            {nazwa}
          </button>
        ))}
      </div>
      {views[aktywny]}
    </div>
  );
}

export default App;
