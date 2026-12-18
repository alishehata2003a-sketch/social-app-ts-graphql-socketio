// The whole GraphQL surface of the app.
// Auth: send the same access token the REST API uses -> Authorization: Bearer <accessToken>
// Every field below is protected unless it is marked public.
// Errors come back in `errors[].extensions`: { code, status }
//   401 UNAUTHENTICATED   no token, expired token or a revoked session
//   403 FORBIDDEN         not the owner of the post/comment
//   404 NOT_FOUND         unknown id
//   409 CONFLICT          email already exists / login with your password
//   422 BAD_USER_INPUT    zod rejected the input, the issues are in extensions.errors
export const typeDefs = `
type User {
    id: ID!
    userName: String!
    email: String            # only filled when the user is you
    bio: String
    gender: Int
    profilePicturePath: String
    isPrivate: Boolean!
    isVerified: Boolean!
    followersCount: Int!
    followingCount: Int!
    followers: [User!]!
    following: [User!]!
    followRequests: [User!]!  # only filled when the user is you
    createdAt: String
}

type Post {
    id: ID!
    content: String!
    author: User!
    commentsCount: Int!
    comments: [Comment!]!     # main comments, each with its replies
    createdAt: String!
    updatedAt: String
}

type Comment {
    id: ID!
    content: String!
    author: User!
    post: ID!
    parent: ID                # null for a main comment, the comment id for a reply
    replies: [Comment!]!
    createdAt: String!
}

type Notification {
    id: ID!
    type: Int!                # 0 follow, 1 follow request, 2 follow accepted, 3 comment, 4 reply
    sender: User!
    target: ID!               # post id for a comment, comment id for a reply
    isSeen: Boolean!
    createdAt: String!
}

type Message {
    id: ID!
    sender: User!
    receiver: User!
    content: String!
    createdAt: String!
}

type AuthPayload {
    accessToken: String!
    refreshToken: String!
}

type MutationResult {
    message: String!
}

input RegisterInput {
    userName: String!
    email: String!
    password: String!
}

input LoginInput {
    email: String!
    password: String!
}

input UpdateProfileInput {
    userName: String
    bio: String
    gender: Int
}

input CreatePostInput {
    content: String!
}

input UpdatePostInput {
    id: ID!
    content: String!
}

input CreateCommentInput {
    postId: ID!
    content: String!
    parentId: ID              # send it to reply to a comment
}

input UpdateCommentInput {
    id: ID!
    content: String!
}

input SendMessageInput {
    receiverId: ID!
    content: String!
}

type Query {
    me: User!
    user(id: ID!): User!
    users(q: String!, page: Int): [User!]!
    feed(page: Int): [Post!]!
    myPosts: [Post!]!
    post(id: ID!): Post!
    postComments(postId: ID!): [Comment!]!
    comment(id: ID!): Comment!
    notifications(page: Int): [Notification!]!
    unseenNotificationsCount: Int!
    messages(userId: ID!, page: Int): [Message!]!   # chat history with that user, oldest first
}

type Mutation {
    # public: the two ways to get a token
    register(input: RegisterInput!): MutationResult!
    verifyAccount(email: String!, code: String!): MutationResult!
    login(input: LoginInput!): AuthPayload!
    refreshToken(refreshToken: String!): AuthPayload!

    logout: MutationResult!
    updateProfile(input: UpdateProfileInput!): User!

    createPost(input: CreatePostInput!): Post!
    updatePost(input: UpdatePostInput!): Post!
    deletePost(id: ID!): MutationResult!

    createComment(input: CreateCommentInput!): Comment!
    updateComment(input: UpdateCommentInput!): Comment!
    deleteComment(id: ID!): MutationResult!

    markNotificationSeen(id: ID!): Notification!
    markAllNotificationsSeen: MutationResult!
    deleteNotification(id: ID!): MutationResult!

    sendMessage(input: SendMessageInput!): Message!
}
`;
