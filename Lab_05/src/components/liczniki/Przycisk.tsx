interface PrzyciskProps {
  onKlik: () => void;
}

export function Przycisk({ onKlik }: PrzyciskProps) {
  return <button onClick={onKlik}>Dodaj</button>;
}
