import { createServer } from "node:http";
import app from "./app";
import { env } from "./lib/config/env";
import { connectDB } from "./lib/db/connection";
import { initSocket } from "./lib/socket/init";

const server = createServer(app);

connectDB()
    .then(() => {
        initSocket(server);
        server.listen(env.port, () => console.log(`Server is running on port ${env.port}`));
    })
    .catch((err) => console.log("DB error:", err.message));
