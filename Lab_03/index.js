// Cwiczenie 1
const startBtn = document.getElementById("start-btn");

if (startBtn) {
  let timerId = null;
  let elapsedTime = 0;

  const display = document.getElementById("stopwatch-display");
  const stopBtn = document.getElementById("stop-btn");
  const resetBtn = document.getElementById("reset-btn");

  function formatTime(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;

    if (minutes > 0) {
      return `${minutes}min ${seconds}s`;
    }
    return `${seconds}s`;
  }

  function updateDisplay() {
    display.textContent = formatTime(elapsedTime);
  }

  startBtn.addEventListener("click", () => {
    if (timerId !== null) return;

    timerId = setInterval(() => {
      elapsedTime++;
      updateDisplay();
    }, 1000);
  });

  stopBtn.addEventListener("click", () => {
    clearInterval(timerId);
    timerId = null;
  });

  resetBtn.addEventListener("click", () => {
    clearInterval(timerId);
    timerId = null;
    elapsedTime = 0;
    updateDisplay();
  });
}

// Cwiczenie 2
const generateBtn = document.getElementById("generate-btn");

if (generateBtn) {
  const minLengthInput = document.getElementById("min-length");
  const maxLengthInput = document.getElementById("max-length");
  const capitalCheckbox = document.getElementById("capital-letters");
  const specialCheckbox = document.getElementById("special-chars");

  const lowercaseChars = "abcdefghijklmnopqrstuvwxyz";
  const uppercaseChars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const specialChars = "!@#$%^&*()_+-=[]{}|;:,.<>?";

  generateBtn.addEventListener("click", () => {
    const minLength = parseInt(minLengthInput.value, 10);
    const maxLength = parseInt(maxLengthInput.value, 10);

    if (
      isNaN(minLength) ||
      isNaN(maxLength) ||
      minLength <= 0 ||
      maxLength <= 0
    ) {
      alert("Wprowadź poprawne wartości długości (większe od 0).");
      return;
    }

    if (minLength > maxLength) {
      alert("Minimalna długość nie może być większa niż maksymalna długość.");
      return;
    }

    const passwordLength =
      Math.floor(Math.random() * (maxLength - minLength + 1)) + minLength;

    let availableChars = lowercaseChars;
    if (capitalCheckbox.checked) {
      availableChars += uppercaseChars;
    }
    if (specialCheckbox.checked) {
      availableChars += specialChars;
    }

    let password = "";
    for (let i = 0; i < passwordLength; i++) {
      const randomIndex = Math.floor(Math.random() * availableChars.length);
      password += availableChars[randomIndex];
    }

    alert(`Wygenerowane hasło: ${password}`);
  });
}

// Cwiczenie 3
const tableBody = document.getElementById("products-table-body");

if (tableBody) {
  const filterInput = document.getElementById("filter-input");
  const sortSelect = document.getElementById("sort-select");

  let allProducts = [];
  function renderProducts(productsToRender) {
    tableBody.innerHTML = "";

    productsToRender.forEach((product) => {
      const row = document.createElement("tr");

      const imgCell = document.createElement("td");
      const img = document.createElement("img");
      img.src = product.thumbnail;
      img.alt = product.title;
      imgCell.appendChild(img);

      const titleCell = document.createElement("td");
      titleCell.textContent = product.title;

      const descCell = document.createElement("td");
      descCell.textContent = product.description;

      row.appendChild(imgCell);
      row.appendChild(titleCell);
      row.appendChild(descCell);

      tableBody.appendChild(row);
    });
  }

  function updateView() {
    const filterValue = filterInput.value.toLowerCase();
    const sortValue = sortSelect.value;

    let filtered = allProducts.filter((product) =>
      product.title.toLowerCase().includes(filterValue),
    );

    if (sortValue === "asc") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortValue === "desc") {
      filtered.sort((a, b) => b.title.localeCompare(a.title));
    }

    renderProducts(filtered);
  }

  async function fetchProducts() {
    try {
      const response = await fetch("https://dummyjson.com/products");
      const data = await response.json();

      allProducts = data.products.slice(0, 30);

      renderProducts(allProducts);
    } catch (error) {
      console.error("Błąd podczas pobierania danych:", error);
    }
  }

  filterInput.addEventListener("input", updateView);
  sortSelect.addEventListener("change", updateView);

  fetchProducts();
}
