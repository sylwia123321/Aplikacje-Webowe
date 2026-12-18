import { useState } from "react";

export function Licznik() {
  const [licznik, setLicznik] = useState<number>(0);

  return (
    <div>
      <div>{licznik}</div>
      <button onClick={() => setLicznik((prev) => prev + 1)}>Dodaj</button>
    </div>
  );
}
