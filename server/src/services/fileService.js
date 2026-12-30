import { v4 as uuidv4 } from "uuid";

class FileService {
  async saveFile(file) {
    if (!file) {
      throw new Error("Файл не найден");
    }

    const MAX_SIZE = 5 * 1024 * 1024;
    if (file.size > MAX_SIZE) {
      throw new Error("Файл больше 5 МБ");
    }

    const allowedTypes = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.mimetype)) {
      throw new Error("Можно загружать только JPG, PNG, WEBP, GIF");
    }

    const fileType = file.name.split(".").pop();
    const fileName = `${uuidv4()}.${fileType}`;
    const filePath = `./uploads/${fileName}`;

    await file.mv(filePath);

    return `/uploads/${fileName}`;
  }
}

export default new FileService();
