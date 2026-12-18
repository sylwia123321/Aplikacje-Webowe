import { useState } from "react";

export function Formularz() {
  const [tekst, setTekst] = useState<string>("");

  return (
    <div>
      <input
        type="text"
        value={tekst}
        onChange={(e) => setTekst(e.target.value)}
        placeholder="Wpisz tekst..."
      />
      <div>{tekst}</div>
    </div>
  );
}
