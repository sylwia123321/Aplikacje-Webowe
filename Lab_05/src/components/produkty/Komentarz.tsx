import { useState } from "react";

export interface KomentarzUser {
  id: number;
  username: string;
  fullName: string;
}

export interface KomentarzProps {
  id: number;
  body: string;
  postId: number;
  likes: number;
  user: KomentarzUser;
}

export function Komentarz({ id, body, postId, likes, user }: KomentarzProps) {
  const [liczbaPolubien, setLiczbaPolubien] = useState<number>(likes);

  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 12,
        marginBottom: 10,
      }}
    >
      <div style={{ fontWeight: 600 }}>
        {user.fullName} (@{user.username})
      </div>
      <div style={{ fontSize: 12, opacity: 0.7 }}>
        Komentarz #{id} · Post #{postId}
      </div>
      <p style={{ margin: "8px 0" }}>{body}</p>
      <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
        <button onClick={() => setLiczbaPolubien((prev) => prev + 1)}>
          👍
        </button>
        <button onClick={() => setLiczbaPolubien((prev) => prev - 1)}>
          👎
        </button>
        <span>Polubienia: {liczbaPolubien}</span>
      </div>
    </div>
  );
}
