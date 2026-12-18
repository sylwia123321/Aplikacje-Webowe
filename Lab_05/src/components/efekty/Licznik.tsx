import { useEffect, useState } from "react";

export function Licznik() {
  const [licznik, setLicznik] = useState<number>(0);

  useEffect(() => {
    console.log("Hello world");
  }, []);

  useEffect(() => {
    if (licznik > 0) {
      console.log(`Licznik zwiększył się do ${licznik}`);
    }
  }, [licznik]);

  return (
    <div>
      <div>{licznik}</div>
      <button onClick={() => setLicznik((prev) => prev + 1)}>Dodaj</button>
    </div>
  );
}
