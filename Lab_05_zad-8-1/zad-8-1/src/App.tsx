import { useEffect, useState } from "react";

const STORAGE_KEY = "licznik_value";

export function App() {
  const [licznik, setLicznik] = useState<number>(() => {
    const zapisane = localStorage.getItem(STORAGE_KEY);
    return zapisane ? Number(zapisane) : 0;
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, String(licznik));
  }, [licznik]);

  return (
    <div>
      <div>{licznik}</div>
      <button onClick={() => setLicznik((prev) => prev + 1)}>Dodaj</button>
    </div>
  );
}

export default App;
