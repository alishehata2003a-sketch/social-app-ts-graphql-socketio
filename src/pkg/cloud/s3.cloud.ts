import { DeleteObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { ICloudProvider } from "./cloud.interface";

interface S3Config {
    region: string;
    accessKey: string;
    secretAccessKey: string;
    bucketName: string;
}

export class S3CloudProvider implements ICloudProvider {
    private client: S3Client;
    private readonly bucketName: string;

    constructor(config: S3Config) {
        this.client = new S3Client({
            region: config.region,
            credentials: { accessKeyId: config.accessKey, secretAccessKey: config.secretAccessKey },
        });
        this.bucketName = config.bucketName;
    }

    async uploadFile(file: Express.Multer.File, path: string): Promise<string> {
        const key = `${path}/${Date.now()}-${file.originalname}`;
        await this.client.send(new PutObjectCommand({ Bucket: this.bucketName, Key: key, Body: file.buffer, ContentType: file.mimetype }));
        return key;
    }

    async deleteFile(key: string): Promise<void> {
        await this.client.send(new DeleteObjectCommand({ Bucket: this.bucketName, Key: key }));
    }
}
