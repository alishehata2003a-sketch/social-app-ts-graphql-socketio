export interface ICacheProvider {
    set(key: string, value: string, ttl: number): Promise<unknown>;
    get(key: string): Promise<string | null>;
    getDel(key: string): Promise<string | null>;
    del(...keys: string[]): Promise<number>;
    incr(key: string, ttl: number): Promise<number>;
}
