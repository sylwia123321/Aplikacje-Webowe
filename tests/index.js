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
      likesBtn.innerText = `Łapka w górę (${element.reactions.likes})`;
      likesBtn.setAttribute("id", "likesID");

      const dislikesBtn = document.createElement("button");
      dislikesBtn.innerText = ` Łapka w dół (${element.reactions.dislikes})`;
      dislikesBtn.setAttribute("id", "dislikesID");

      if (element.reactions.dislikes > 40) console.log("should be red");

      reactions.appendChild(likesBtn);
      reactions.appendChild(dislikesBtn);

      post.appendChild(title);
      post.appendChild(body);
      post.appendChild(reactions);

      postsContainer.appendChild(post);
    });
  });

document.addEventListener("DOMContentLoaded", () => {
  //
});
