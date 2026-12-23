# Rayon, book recommendations

My lab phase project "Book Recommendation App", built with the MERN stack (MongoDB, Express, React, Node.js). "Rayon" means shelf in French. People recommend books they liked, and each user gets a personal feed.

**Live app:** https://book-recommendation-app-pied.vercel.app

![Books for you](docs/feed.jpg)

![Search with Open Library](docs/search.jpg)

## What you can do

- search a book by title, author or genre, with the Open Library API
- recommend a book: the title, author, cover and description are filled in from the search
- see a book page with its description, its average rating and all its recommendations
- rate a book from 1 to 5, the average changes right away
- like and comment recommendations, follow other readers
- choose your favourite genres and get a feed made for you

## How the feed works

The API takes the latest 100 recommendations of other people and gives points to each one:

- 3 points if I follow the person
- 2 points if the genre is one of my favourites
- 1 point if I liked another book of this genre

The best scores come first, then the most recent. The page shows the reason, for example "Because you follow Ann".

## Project structure

```
api/index.js          Vercel function, gives the requests to Express
server/src/
  app.js              Express app: routes and errors
  openLibrary.js      calls to the Open Library API, with a 10 minute cache
  middleware/auth.js  checks the JWT token
  models/             User, Book, Rating, Recommendation
  routes/             auth, books, recommendations, users
client/src/
  context/            AuthContext, keeps the user logged in
  components/         RecommendationCard, Stars, Cover...
  pages/              Home, Search, Recommend, BookPage, Profile, Login, Register
```

## API

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/books/search?by=title|author|genre&q=` search on Open Library
- `GET /api/books/description/:work` description of a book from Open Library
- `GET /api/books/:id` a book with its recommendations
- `PUT /api/books/:id/rating` rate a book
- `GET /api/recommendations` the latest ones, `GET /api/recommendations/feed` my feed
- `POST /api/recommendations`, `DELETE /api/recommendations/:id`
- `PUT` or `DELETE /api/recommendations/:id/like`
- `POST /api/recommendations/:id/comments`, `DELETE /api/recommendations/:id/comments/:commentId`
- `GET /api/users/:id` public profile, `PATCH /api/users/me` my genres
- `PUT` or `DELETE /api/users/:id/follow`

Some choices I made:

- React never calls Open Library directly for the search. Express does it, so I can keep the answers in a cache and show a clear message if the service is down
- a book is identified by its title and author in lowercase, so two people recommending it share the same page
- a user has one rating per book, with a unique index. Rating again replaces the old one
- a like uses `$addToSet`, so a double click counts once
- the email is never shown on the public pages

## Run it locally

You need Node.js 20+ and MongoDB.

```bash
npm run install:all
cp server/.env.example server/.env
```

Fill `server/.env`, then start the API and the React app in two terminals:

```bash
npm run dev:server
npm run dev:client
```

Open http://localhost:5173.

## Deploy on Vercel

Import the repository on Vercel and add two environment variables, `MONGO_URI` and `JWT_SECRET`. The rest is in `vercel.json`.

## Tests

I tested the API with 49 checks on a temporary database, all passing: real searches on Open Library, two people adding the same new book at the same time, averages, likes sent twice, and the order of the feed. I also used the app in the browser, on desktop and mobile size.

Book data and covers come from [Open Library](https://openlibrary.org).
