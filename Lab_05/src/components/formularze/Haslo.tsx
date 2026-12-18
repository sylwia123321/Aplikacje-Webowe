import { useState } from "react";

export function Haslo() {
  const [haslo, setHaslo] = useState<string>("");
  const [powtorzHaslo, setPowtorzHaslo] = useState<string>("");

  let komunikat = "";
  if (haslo === "" && powtorzHaslo === "") {
    komunikat = "Proszę wprowadzić hasło";
  } else if (haslo !== powtorzHaslo) {
    komunikat = "Hasła nie są zgodne";
  }

  return (
    <div>
      <div>
        <label>
          Hasło
          <input
            type="text"
            value={haslo}
            onChange={(e) => setHaslo(e.target.value)}
          />
        </label>
      </div>
      <div>
        <label>
          Powtórz Hasło
          <input
            type="text"
            value={powtorzHaslo}
            onChange={(e) => setPowtorzHaslo(e.target.value)}
          />
        </label>
      </div>
      <div>{komunikat}</div>
    </div>
  );
}
