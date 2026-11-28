# Web-Development-

CSE343 - Web Development course at ASU engineering.

## Labs

| Lab | Folder | Description |
| --- | --- | --- |
| Lab 2 | [Lab 2 task/](Lab%202%20task/Lab%202%20task.html) | Personal portfolio page built with semantic HTML and CSS (About, Projects, Contact). |
| Lab 3 & 4 | [Lab 3 & 4 task/](Lab%203%20%26%204%20task/) | Lab 3: iOS-style interactive calculator with keyboard support. Lab 4: Todo app with filters, inline editing, and localStorage persistence. |
| Lab 5 | [Lab 5 task/](Lab%205%20task/index.html) | Movie Watchlist built with React: add and remove movies, star ratings, comment reviews, and emoji star summaries. |
| Lab 7 | [Lab 8 task/lab 7/Frontend/mini-twitter/](Lab%208%20task/lab%207/Frontend/mini-twitter/) | Mini Twitter frontend built with React and Vite: create posts, view posts, and add comments. |
| Lab 8 | [Lab 8 task/](Lab%208%20task/Lab%208%20task.js) | Express REST API for posts and comments, with CORS and JSON body parsing. |

## Running

Open the HTML file for a lab directly in a browser, or serve the repository statically:

```bash
python -m http.server 8000
```

Then visit:

- `http://localhost:8000/Lab%202%20task/Lab%202%20task.html`
- `http://localhost:8000/Lab%203%20%26%204%20task/Lab%203%20task.html`
- `http://localhost:8000/Lab%203%20%26%204%20task/Lab%204%20task.html`
- `http://localhost:8000/Lab%205%20task/index.html`

Lab 5 loads React, ReactDOM, and Babel from a CDN, so an internet connection is required the first time it is opened.

Lab 8 is an Express server. Install its dependencies and start it with:

```bash
cd "Lab 8 task"
npm install
node "Lab 8 task.js"
```

The API then runs at `http://localhost:3000` (`GET /`, `GET/POST /posts`, `GET /posts/:id`, `GET/POST /posts/:id/comments`).
