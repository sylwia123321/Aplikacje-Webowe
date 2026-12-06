const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const sequelize = require("./database");
const User = require("./User");

const app = express();
const PORT = 3003;
const JWT_SECRET = "tajny-klucz-ksiegarni-lab04";

app.use(express.json());

// POST /api/register -> rejestruje użytkownika (email, password) i zwraca id
app.post("/api/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Podaj email oraz password" });
    }

    const existingUser = await User.findOne({ where: { email } });
    if (existingUser) {
      return res
        .status(409)
        .json({ error: "Użytkownik z takim email już istnieje" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await User.create({
      email,
      password: hashedPassword,
    });

    res.status(201).json({ id: user.id });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/login -> loguje użytkownika (email + password) i zwraca JWT token
app.post("/api/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: "Podaj email oraz password" });
    }

    const user = await User.findOne({ where: { email } });
    if (!user) {
      return res.status(401).json({ error: "Nieprawidłowy email lub hasło" });
    }

    // Porównujemy podane hasło z zahaszowanym w bazie
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ error: "Nieprawidłowy email lub hasło" });
    }

    const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "2h",
    });

    res.status(200).json({ token });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Users service listening on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Błąd bazy danych:", err);
  });
