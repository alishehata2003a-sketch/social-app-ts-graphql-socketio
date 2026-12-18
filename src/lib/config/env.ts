import "dotenv/config";

function required(key: string): string {
    const value = process.env[key];
    if (!value) throw new Error(`Missing env: ${key}`);
    return value;
}

export const env = {
    port: Number(process.env.PORT ?? 3000),
    mongoUri: required("MONGO_URI"),
    redisUrl: required("REDIS_URL"),
    jwt: { accessSecret: required("ACCESS_SECRET"), refreshSecret: required("REFRESH_SECRET") },
    mail: { user: required("MAIL_USER"), pass: required("MAIL_PASS") },
    s3: {
        region: process.env.AWS_REGION ?? "",
        accessKey: process.env.AWS_ACCESS_KEY ?? "",
        secretAccessKey: process.env.AWS_SECRET_KEY ?? "",
        bucketName: process.env.AWS_BUCKET ?? "",
    },
    googleClientId: required("GOOGLE_CLIENT_ID"),
};
