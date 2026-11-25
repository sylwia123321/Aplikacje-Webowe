fetch("https://dummyjson.com/quotes")
  .then((res) => res.json())
  .then((data) => {
    const T = data.quotes;
    T.forEach((element) => {
      const quote = document.createElement("div");
      quote.classList.add("quote");
      quote.innerHTML = element.id + element.author;
      //quotesDiv.appendChild(quote);

      quote.addEventListener("click", () => {
        mainQuote.innerHTML = element.quote;
      });
    });
  });

// 1. Posty proszę pobrać z https://dummyjson.com/posts - wyświetlić ich tytuły oraz opisy i ustawić początkowe wartości łaapek w górę i w dół na podstawie danych z DummyJSON.
// 2. Łapki w górę oraz w dół można zwiększać lub zmniejszać (+/-) - jednak wartość nie może być mniejsza niż 0.
// 3. JEżeli ilość łapek w dół jest większ niż 40, należy podświetlić kartę na czerwono.

const postsContainer = document.querySelector("#posts");

fetch("https://dummyjson.com/posts")
  .then((res) => res.json())
  .then((data) => {
    const T = data.posts;

    T.forEach((element) => {
      const post = document.createElement("div");
      post.classList.add("post");

      const title = document.createElement("h3");
      title.innerText = element.title;

      const body = document.createElement("p");
      body.innerText = element.body;

      const reactions = document.createElement("div");
      reactions.classList.add("reactions");

      const likesBtn = document.createElement("button");
      likesBtn.innerText = `Łapka w górę ${element.reactions.likes}`;

      const dislikesBtn = document.createElement("button");
      dislikesBtn.innerText = ` Łapka w dół ${element.reactions.dislikes}`;

      reactions.appendChild(likesBtn);
      reactions.appendChild(dislikesBtn);

      post.appendChild(title);
      post.appendChild(body);
      post.appendChild(reactions);

      postsContainer.appendChild(post);
    });
  });
