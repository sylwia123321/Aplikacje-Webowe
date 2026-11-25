function equation(a, b) {
  return a - b;
}

function equationWithExtra1(a, b, op) {
  a += 1;
  b += 1;
  return op(a, b);
}

const w3 = equationWithExtra1(2, 2, equation);
console.log(w3);

const w4 = equationWithExtra1(2, 2, (a, b) => {
  return a * b;
});
console.log(w4);

const bt = document.getElementById("bt");
const parent = document.getElementById("parent");

bt.addEventListener("click", (e) => {
  const newchild = document.createElement("div");
  let counter = 0;
  newchild.innerHTML = counternewChild.classList = "klasa2";

  newchild.addEventListener("click", (ev) => {
    counter += 1;
    newchild.innerHTML = counter;
  });

  parent.appendChild(newChild);
});
