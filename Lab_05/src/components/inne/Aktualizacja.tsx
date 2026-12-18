import { useState } from "react";

interface ProduktState {
  nazwa: string;
  cena: number;
}

export function Aktualizacja() {
  const [produkt, setProdukt] = useState<ProduktState>({
    nazwa: "Pomidor",
    cena: 50,
  });

  const zmienCene = () => {
    setProdukt((prev) => ({
      ...prev,
      cena: 100,
    }));
  };

  return (
    <div>
      <div>
        Aktualnie {produkt.nazwa} kosztuje {produkt.cena}
      </div>
      <button onClick={zmienCene}>Zmień cenę</button>
    </div>
  );
}
