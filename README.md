# Social App API

Node.js + TypeScript + Express 5 + MongoDB (Mongoose), with Redis for sessions/OTP,
GraphQL on top of the same services, and Socket.io for the real-time chat.
Each feature is split into controller / service / repository / dto / errors.

## Features
- **Auth:** register + OTP email verification, login, Google login, refresh, logout, forgot/reset password
- **Users:** profile, profile picture, privacy, follow / unfollow / follow requests, search, suggestions
- **Posts:** CRUD + feed (`GET /posts` returns your posts and the posts of people you follow, 10 per page)
- **Comments:** CRUD under `/posts/:postId/comments` and `/comments/:id`, with **replies** (`parentId`)
- **Notifications:** follow, follow request, request accepted, comment, reply — list, unseen count, mark seen, delete
- **GraphQL:** profiles, posts/feed, comments with replies, notifications and chat history on `POST /graphql`
- **Socket.io:** authenticated real-time chat — private messages, typing and presence

## Setup
1. `npm install`
2. Copy `.env.example` to `.env` and fill it in
3. Start MongoDB and Redis
4. `npm run dev`

## Environment
| Variable | Needed for |
|---|---|
| `MONGO_URI`, `REDIS_URL`, `ACCESS_SECRET`, `REFRESH_SECRET` | everything |
| `MAIL_USER`, `MAIL_PASS` | sending OTP emails (Gmail App Password) |
| `GOOGLE_CLIENT_ID` | Google login only |
| `AWS_REGION`, `AWS_ACCESS_KEY`, `AWS_SECRET_KEY`, `AWS_BUCKET` | profile picture upload only |

> `POST /users/me/picture` and `DELETE /users/me/picture` need real S3 credentials.
> Without them these two endpoints return 500. Everything else works without AWS.

## Comments and replies
A comment with no `parentId` is a main comment. A comment with `parentId` is a reply to that comment.

```
POST   /posts/:postId/comments     { "content": "nice", "parentId": "<commentId>" }   // parentId optional
GET    /posts/:postId/comments     // main comments, each one with its "replies" array
PATCH  /comments/:id               // content, comment owner only
DELETE /comments/:id               // comment owner or post owner, deletes the replies too
```

Deleting a comment deletes its replies, and the notifications that pointed at them.

## Notifications
The sheet calls the flag `is_seen`; in code and in the API it is `isSeen` (the project is camelCase).
A notification is created for a comment, a reply, a follow, a follow request and an accepted request,
and never for your own action.

```
GET    /notifications              // newest first, 20 per page
GET    /notifications/unseen-count // { "count": n }  where isSeen = false
PATCH  /notifications/:id/seen     // the click: isSeen = true
PATCH  /notifications/seen-all     // isSeen = true for all of them
DELETE /notifications/:id
```

## GraphQL
`POST /graphql` with `{ "query": "...", "variables": { ... } }` and the same bearer token as the REST API:
`Authorization: Bearer <accessToken>`. `GET /graphql?query=...` works too.

The context (`src/app/graphql/context.ts`) verifies the token and the redis session before any resolver runs,
and every protected resolver starts with `auth(context)`. Resolvers only delegate: they call the same
services/repositories the REST controllers call, so the rules are written once.

Errors come back in `errors[].extensions`:
`UNAUTHENTICATED` (401), `FORBIDDEN` (403), `NOT_FOUND` (404), `CONFLICT` (409), `BAD_USER_INPUT` (422).

```graphql
mutation {
  login(input: { email: "ali@example.com", password: "Password123!" }) { accessToken refreshToken }
}

query {
  me { id userName email followersCount }
  feed(page: 1) { id content author { userName } commentsCount }
}

mutation {
  createComment(input: { postId: "POST_ID", content: "nice", parentId: "COMMENT_ID" }) {
    id content parent replies { id content author { userName } }
  }
}

query {
  postComments(postId: "POST_ID") { id content replies { id content } }
  notifications(page: 1) { id type isSeen sender { userName } }
  messages(userId: "USER_ID") { id content sender { userName } receiver { userName } }
}
```

Files: `src/app/graphql/schema.ts` (typeDefs), `resolvers.ts`, `context.ts`, `errors.ts`, `route.ts`.

## Socket.io
The socket server runs on the same HTTP server. The handshake is authenticated with the access token:

```js
const socket = io("http://localhost:3000", { auth: { token: accessToken } });
```

`io.use` verifies the token and the redis session (same rule as REST), stores the user on `socket.data.userId`,
and every connection joins the room `user:<userId>`.

| Direction | Event | Payload |
|---|---|---|
| client -> server | `send_message` | `{ receiverId, content }` — saved in MongoDB, ack `{ ok, message }` |
| client -> server | `typing` | `{ receiverId, isTyping }` |
| server -> client | `new_message` | `{ id, sender, receiver, content, createdAt }` — only to `user:<receiverId>` |
| server -> client | `user_typing` | `{ from, isTyping }` |
| server -> client | `user_online` / `user_offline` | `{ userId, at }` — to the user's followers and following |

Private messages are never broadcast: they go to the receiver's room only.
Messages saved here are what the GraphQL `messages` query returns.

Run the whole flow (two accounts, presence, message, typing, then the history through GraphQL):

```
USER1_EMAIL=... USER1_PASSWORD=... USER2_EMAIL=... USER2_PASSWORD=... npm run socket:demo
```

## Postman
Import `Social App API (GraphQL & Socket.io).postman_collection.json` and run the folders in order.
- Auth, Users, Posts, Comments, Notifications are the REST API.
- GraphQL has the queries and mutations, in the order they depend on each other. `1. Login` fills `accessToken`
  for the whole collection; the create requests fill `postId`, `commentId`, `replyId`, `notificationId`, `messageId`.
  Request `2. Auth Error (no token)` is sent without a token on purpose to show the `UNAUTHENTICATED` error.
- Socket.io holds the handshake check; the events are described in the folder description and exercised by `npm run socket:demo`.
- Fill `userId` (a second verified account) — it is used for follow, profile, and as the other side of the chat.
- The OTP codes in the bodies (`123456`) must be replaced with the code from the email.
- `Final Steps` runs last on purpose: changing/resetting the password and logging out invalidate the current tokens.
