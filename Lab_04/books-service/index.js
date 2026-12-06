const express = require("express");
const jwt = require("jsonwebtoken");
const sequelize = require("./database");
const Book = require("./Book");

const app = express();
const PORT = 3001;
const JWT_SECRET = "tajny-klucz-ksiegarni-lab04";

app.use(express.json());

// Middleware sprawdzający token JWT w nagłówku: Authorization: Bearer <token>
function authenticateJWT(req, res, next) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error:
        "Brak tokena JWT (wymagany nagłówek Authorization: Bearer <token>)",
    });
  }

  const token = authHeader.split(" ")[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: "Niepoprawny lub wygasły token JWT" });
  }
}

// GET /api/books - lista wszystkich książek (otwarte)
app.get("/api/books", async (req, res) => {
  try {
    const books = await Book.findAll();
    res.json(books);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/books/:bookId - dane konkretnej książki (otwarte)
app.get("/api/books/:bookId", async (req, res) => {
  try {
    const book = await Book.findByPk(req.params.bookId);
    if (!book) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json(book);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/books - dodaje nową książkę (wymaga JWT)
app.post("/api/books", authenticateJWT, async (req, res) => {
  try {
    const { title, author, year } = req.body;
    if (!title || !author || year === undefined) {
      return res
        .status(400)
        .json({ error: "title, author and year are required" });
    }
    const book = await Book.create({ title, author, year });
    res.status(201).json({ id: book.id });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/books/:bookId - usuwa książkę o podanym id (wymaga JWT)
app.delete("/api/books/:bookId", authenticateJWT, async (req, res) => {
  try {
    const deleted = await Book.destroy({ where: { id: req.params.bookId } });
    if (!deleted) {
      return res.status(404).json({ error: "Book not found" });
    }
    res.json({ deleted: true, id: Number(req.params.bookId) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

sequelize.sync().then(() => {
  app.listen(PORT, () => {
    console.log(`Books service listening on http://localhost:${PORT}`);
  });
});
