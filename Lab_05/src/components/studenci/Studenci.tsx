export interface Student {
  imie: string;
  nazwisko: string;
  rocznik: number;
}

const Students: Student[] = [
  { imie: "Anna", nazwisko: "Nowak", rocznik: 2003 },
  { imie: "Jan", nazwisko: "Kowalski", rocznik: 2002 },
  { imie: "Aneta", nazwisko: "Ptak", rocznik: 2004 },
];

export function Studenci() {
  return (
    <table>
      <thead>
        <tr>
          <th>Imię</th>
          <th>Nazwisko</th>
          <th>Rocznik</th>
        </tr>
      </thead>
      <tbody>
        {Students.map((s, idx) => (
          <tr key={`${s.imie}-${s.nazwisko}-${idx}`}>
            <td>{s.imie}</td>
            <td>{s.nazwisko}</td>
            <td>{s.rocznik}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
