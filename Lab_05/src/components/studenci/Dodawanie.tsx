import { useState, type FormEvent } from "react";
import type { Student } from "./Studenci";

interface DodawanieProps {
  onDodaj: (student: Student) => void;
}

export function Dodawanie({ onDodaj }: DodawanieProps) {
  const [imie, setImie] = useState("");
  const [nazwisko, setNazwisko] = useState("");
  const [rocznik, setRocznik] = useState("");
  const [blad, setBlad] = useState("");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const rocznikNum = Number(rocznik);

    if (!imie.trim() || !nazwisko.trim() || !rocznik.trim()) {
      setBlad("Wszystkie pola muszą być wypełnione.");
      return;
    }
    if (
      !Number.isInteger(rocznikNum) ||
      rocznikNum < 1900 ||
      rocznikNum > 2026
    ) {
      setBlad("Rocznik musi być poprawną liczbą.");
      return;
    }

    onDodaj({
      imie: imie.trim(),
      nazwisko: nazwisko.trim(),
      rocznik: rocznikNum,
    });

    setImie("");
    setNazwisko("");
    setRocznik("");
    setBlad("");
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="text"
        placeholder="Imię"
        value={imie}
        onChange={(e) => setImie(e.target.value)}
      />
      <input
        type="text"
        placeholder="Nazwisko"
        value={nazwisko}
        onChange={(e) => setNazwisko(e.target.value)}
      />
      <input
        type="text"
        placeholder="Rocznik (np. 2003)"
        value={rocznik}
        onChange={(e) => setRocznik(e.target.value)}
      />
      <button type="submit">Dodaj</button>
      {blad && <div style={{ color: "crimson" }}>{blad}</div>}
    </form>
  );
}
