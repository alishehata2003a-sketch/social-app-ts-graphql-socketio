import { RedisCacheProvider } from "../../pkg/cache/redis";
import { env } from "../config/env";

export const cache = new RedisCacheProvider(env.redisUrl);
