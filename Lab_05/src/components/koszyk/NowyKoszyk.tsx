import { Produkt } from "./Produkt";

const Produkty: string[] = [
  "Jabłko",
  "Gruszka",
  "Banan",
  "Pomarańcza",
  "Truskawka",
];

export function NowyKoszyk() {
  return (
    <div>
      <h2>Nowy koszyk</h2>
      {Produkty.map((nazwa, index) => (
        <Produkt key={`${nazwa}-${index}`} nazwa={nazwa} />
      ))}
    </div>
  );
}
