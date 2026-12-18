import { useState } from "react";
import { Przycisk } from "./Przycisk";

export function NowyLicznik() {
  const [licznik, setLicznik] = useState<number>(0);

  const inkrementuj = () => {
    setLicznik((prev) => prev + 1);
  };

  return (
    <div>
      <div>{licznik}</div>
      <Przycisk onKlik={inkrementuj} />
    </div>
  );
}
