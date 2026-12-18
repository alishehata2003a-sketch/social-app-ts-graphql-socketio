import express from "express";
import { router } from "./route";
import { errorHandler } from "./lib/error";

const app = express();
app.use(express.json());
app.use(router);
app.use(errorHandler);

export default app;
