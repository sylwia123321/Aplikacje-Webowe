import { useState } from "react";
import { Dodawanie } from "./Dodawanie";
import type { Student } from "./Studenci";

const initialStudents: Student[] = [
  { imie: "Anna", nazwisko: "Nowak", rocznik: 2003 },
  { imie: "Jan", nazwisko: "Kowalski", rocznik: 2002 },
  { imie: "Maja", nazwisko: "Wiśniewska", rocznik: 2004 },
];

export function StudentManager() {
  const [studenci, setStudenci] = useState<Student[]>(initialStudents);

  const dodajStudenta = (nowy: Student) => {
    setStudenci((prev) => [...prev, nowy]);
  };

  return (
    <div>
      <table>
        <thead>
          <tr>
            <th>Imię</th>
            <th>Nazwisko</th>
            <th>Rocznik</th>
          </tr>
        </thead>
        <tbody>
          {studenci.map((s, idx) => (
            <tr key={`${s.imie}-${s.nazwisko}-${idx}`}>
              <td>{s.imie}</td>
              <td>{s.nazwisko}</td>
              <td>{s.rocznik}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <Dodawanie onDodaj={dodajStudenta} />
    </div>
  );
}
