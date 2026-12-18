import { Redis } from "ioredis";
import { ICacheProvider } from "./cache.interface";

export class RedisCacheProvider implements ICacheProvider {
    private client: Redis;

    constructor(url: string) {
        this.client = new Redis(url);
        this.client.on("error", (err) => console.log("redis error:", err.message));
    }

    set(key: string, value: string, ttl: number) { return this.client.set(key, value, "EX", ttl); }
    get(key: string) { return this.client.get(key); }
    getDel(key: string) { return this.client.getdel(key); }
    del(...keys: string[]) { return this.client.del(...keys); }

    async incr(key: string, ttl: number) {
        const count = await this.client.incr(key);
        if ((await this.client.ttl(key)) < 0) await this.client.expire(key, ttl);
        return count;
    }
}