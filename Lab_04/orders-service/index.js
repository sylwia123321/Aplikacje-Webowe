const express = require("express");
const axios = require("axios");
const jwt = require("jsonwebtoken");
const sequelize = require("./database");
const Order = require("./Order");

const app = express();
const PORT = 3002;
const BOOKS_SERVICE_URL = "http://localhost:3001";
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

// 1. GET /api/orders/:userId -> zwraca listę zamówień konkretnego użytkownika (otwarte)
app.get("/api/orders/:userId", async (req, res) => {
  try {
    const orders = await Order.findAll({
      where: { userId: req.params.userId },
    });
    res.status(200).json(orders);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. POST /api/orders -> dodaje zamówienie (userId, bookId, quantity) i zwraca id (wymaga JWT)
// Najpierw sprawdza przez HTTP w Serwisie 1, czy książka o podanym bookId istnieje
app.post("/api/orders", authenticateJWT, async (req, res) => {
  try {
    const { userId, bookId, quantity } = req.body;

    if (
      userId === undefined ||
      bookId === undefined ||
      quantity === undefined
    ) {
      return res
        .status(400)
        .json({ error: "Podaj userId, bookId oraz quantity" });
    }

    // Pytamy Serwis 1 (port 3001), czy książka istnieje
    try {
      await axios.get(`${BOOKS_SERVICE_URL}/api/books/${bookId}`);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        return res
          .status(404)
          .json({ error: "Książka o podanym bookId nie istnieje" });
      }
      return res.status(503).json({
        error: "Nie udało się połączyć z serwisem książek (port 3001)",
      });
    }

    const newOrder = await Order.create({ userId, bookId, quantity });
    res.status(201).json({ id: newOrder.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. DELETE /api/orders/:orderId -> usuwa zamówienie o podanym id (wymaga JWT)
app.delete("/api/orders/:orderId", authenticateJWT, async (req, res) => {
  try {
    const deletedRows = await Order.destroy({
      where: { id: req.params.orderId },
    });

    if (deletedRows === 0) {
      return res
        .status(404)
        .json({ error: "Nie znaleziono zamówienia o takim id" });
    }

    res.status(200).json({ deleted: true, id: Number(req.params.orderId) });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. PATCH /api/orders/:orderId -> aktualizuje wybrane dane zamówienia (np. quantity) (wymaga JWT)
app.patch("/api/orders/:orderId", authenticateJWT, async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.orderId);
    if (!order) {
      return res
        .status(404)
        .json({ error: "Nie znaleziono zamówienia o takim id" });
    }

    const { userId, bookId, quantity } = req.body;

    if (userId !== undefined) order.userId = userId;
    if (bookId !== undefined) order.bookId = bookId;
    if (quantity !== undefined) order.quantity = quantity;

    await order.save();
    res.status(200).json(order);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Orders service listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Błąd bazy danych:", err);
  });
