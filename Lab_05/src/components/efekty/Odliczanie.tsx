import { useEffect, useState } from "react";

export function Odliczanie() {
  const [pozostalo, setPozostalo] = useState<number>(15);
  const [dziala, setDziala] = useState<boolean>(false);

  useEffect(() => {
    if (!dziala) return;

    const id = window.setInterval(() => {
      setPozostalo((prev) => {
        if (prev <= 0.1) {
          setDziala(false);
          return 0;
        }
        return Number((prev - 0.1).toFixed(1));
      });
    }, 100);

    return () => window.clearInterval(id);
  }, [dziala]);

  const zakonczone = pozostalo <= 0;

  return (
    <div>
      <div>{pozostalo.toFixed(1)} sek</div>
      <button disabled={zakonczone} onClick={() => setDziala((prev) => !prev)}>
        {zakonczone ? "Odliczanie zakończone" : dziala ? "STOP" : "START"}
      </button>
    </div>
  );
}
