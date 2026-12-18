/**
 * Walks the whole real-time chat flow against a server that is already running.
 *
 *   1. logs the two users in over REST (both accounts must be verified)
 *   2. makes user1 follow user2, so presence has someone to reach
 *   3. connects both sockets with handshake.auth.token
 *   4. sends a message and a typing event, and waits for new_message / user_typing
 *   5. reads the same conversation back through GraphQL to prove it was saved
 *
 *   USER1_EMAIL=... USER1_PASSWORD=... USER2_EMAIL=... USER2_PASSWORD=... npm run socket:demo
 */
import "dotenv/config";
import { io, Socket } from "socket.io-client";

const baseUrl = process.env.BASE_URL ?? `http://localhost:${process.env.PORT ?? 3000}`;

type Session = { accessToken: string; id: string; userName: string };

const required = (key: string) => {
    const value = process.env[key];
    if (!value) throw new Error(`Missing ${key}`);
    return value;
};

async function login(emailKey: string, passwordKey: string): Promise<Session> {
    const email = required(emailKey);
    const password = required(passwordKey);
    const res = await fetch(`${baseUrl}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(`${email}: ${body.message}`);
    const me = await graphql(body.accessToken, "{ me { id userName } }");
    return { accessToken: body.accessToken, id: me.me.id, userName: me.me.userName };
}

async function graphql(token: string, query: string, variables?: object) {
    const res = await fetch(`${baseUrl}/graphql`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ query, variables }),
    });
    const body = await res.json();
    if (body.errors) throw new Error(JSON.stringify(body.errors));
    return body.data;
}

function connect(session: Session): Promise<Socket> {
    const socket = io(baseUrl, { auth: { token: session.accessToken }, transports: ["websocket"] });
    return new Promise((resolve, reject) => {
        socket.once("connect", () => resolve(socket));
        socket.once("connect_error", (error) => reject(new Error(`${session.userName}: ${error.message}`)));
    });
}

function waitFor<T>(socket: Socket, event: string, timeout = 5000) {
    return new Promise<T>((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`timed out waiting for ${event}`)), timeout);
        socket.once(event, (payload: T) => {
            clearTimeout(timer);
            resolve(payload);
        });
    });
}

const step = (text: string) => console.log(`\n${text}`);

async function main() {
    step("1. login");
    const user1 = await login("USER1_EMAIL", "USER1_PASSWORD");
    const user2 = await login("USER2_EMAIL", "USER2_PASSWORD");
    console.log(`   ${user1.userName} (${user1.id})  <->  ${user2.userName} (${user2.id})`);

    step("2. user1 follows user2");
    await fetch(`${baseUrl}/users/${user2.id}/follow`, {
        method: "POST",
        headers: { Authorization: `Bearer ${user1.accessToken}` },
    });

    step("3. connect the sockets");
    const socket2 = await connect(user2);
    console.log(`   ${user2.userName} connected`);
    const online = waitFor<{ userId: string }>(socket2, "user_online");
    const socket1 = await connect(user1);
    console.log(`   ${user1.userName} connected`);
    console.log(`   user_online seen by ${user2.userName}:`, await online);

    step("4. send_message -> new_message");
    const incoming = waitFor<{ content: string; sender: string; receiver: string }>(socket2, "new_message");
    const ack = await new Promise<{ ok: boolean; message: { id: string } }>((resolve) => {
        socket1.emit("send_message", { receiverId: user2.id, content: "hello from the socket demo" }, resolve);
    });
    console.log(`   ack to sender:`, ack.ok ? `saved ${ack.message.id}` : ack);
    console.log(`   new_message at receiver:`, await incoming);

    step("5. typing -> user_typing");
    const typing = waitFor<{ from: string; isTyping: boolean }>(socket2, "user_typing");
    socket1.emit("typing", { receiverId: user2.id, isTyping: true });
    console.log(`   user_typing at receiver:`, await typing);

    step("6. the same message through GraphQL");
    const history = await graphql(user1.accessToken, "query ($userId: ID!) { messages(userId: $userId) { id content sender { userName } } }", { userId: user2.id });
    console.log(`   messages with ${user2.userName}:`, history.messages.slice(-3));

    step("7. disconnect");
    const offline = waitFor<{ userId: string }>(socket2, "user_offline");
    socket1.disconnect();
    console.log(`   user_offline seen by ${user2.userName}:`, await offline);
    socket2.disconnect();
    console.log("\nSocket flow finished.");
}

main().catch((error) => {
    console.error("\nSocket demo failed:", error instanceof Error ? error.message : error);
    console.error("Set USER1_EMAIL, USER1_PASSWORD, USER2_EMAIL, USER2_PASSWORD (verified accounts) and make sure the server is running.");
    process.exit(1);
});
