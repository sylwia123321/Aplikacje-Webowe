import { useState } from "react";

export function Logowanie() {
  const [login, setLogin] = useState<string>("");
  const [haslo, setHaslo] = useState<string>("");
  const [powtorzHaslo, setPowtorzHaslo] = useState<string>("");

  const czyJakiesPolePuste =
    login.trim() === "" || haslo.trim() === "" || powtorzHaslo.trim() === "";

  const handleLogin = () => {
    if (haslo !== powtorzHaslo) {
      alert("Hasła nie są zgodne");
      return;
    }
    alert("Zalogowano poprawnie");
  };

  return (
    <div>
      <div>
        <label>
          Nazwa użytkownika
          <input
            type="text"
            value={login}
            onChange={(e) => setLogin(e.target.value)}
          />
        </label>
      </div>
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
      <button disabled={czyJakiesPolePuste} onClick={handleLogin}>
        Logowanie
      </button>
    </div>
  );
}
