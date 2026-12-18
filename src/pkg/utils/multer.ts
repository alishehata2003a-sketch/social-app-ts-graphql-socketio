import multer, { diskStorage } from "multer";

export function multerUpload() {
    return multer({ storage: diskStorage({}), limits: { fileSize: 2 * 1024 * 1024 } });
}

export function multerUploadSingle(fieldName: string) {
    return multerUpload().single(fieldName);
}
