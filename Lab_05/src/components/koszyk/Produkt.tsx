interface ProduktProps {
  nazwa: string;
}

export function Produkt({ nazwa }: ProduktProps) {
  return <div>{nazwa}</div>;
}
