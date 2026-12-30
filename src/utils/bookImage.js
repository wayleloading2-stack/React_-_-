import logo from "../images/logo.svg";
import image1 from "../images/16.webp";
import image2 from "../images/ultra.webp";
import image3 from "../images/pixel9.webp";
import image4 from "../images/mi14t.webp";
import image5 from "../images/16pro.webp";
import image6 from "../images/s25.webp";
import image7 from "../images/pixelpro.webp";
import image8 from "../images/mi15.webp";

export const API_URL = "http://localhost:5000";

export function photo(item) {
  if (!item.image) return logo;
  if (item.image.startsWith("/uploads/")) return API_URL + item.image;
  return item.image;
}

export function price(value) {
  return value.toLocaleString("ru-RU") + " ₽";
}

export function specs(phone) {
  const rows = {};
  for (const line of phone.description.split("\n")) {
    if (!line.trim()) continue;
    const colon = line.indexOf(":");
    if (colon > 0) rows[line.slice(0, colon).trim()] = line.slice(colon + 1).trim();
    else rows["Описание"] = ((rows["Описание"] || "") + " " + line).trim();
  }
  return rows;
}

export const products = [
  {
    _id: "iphone16",
    title: "iPhone 16",
    category: { name: "Apple" },
    author: "128 ГБ, ультрамарин",
    price: 63990,
    quantity: 7,
    image: image1,
    description: "Экран: 6,1″ OLED\nПроцессор: Apple A18\nОсновные камеры: 48 + 12 Мп\nФронтальная камера: 12 Мп\nВес: 170 г"
  },
  {
    _id: "s25ultra",
    title: "Samsung Galaxy S25 Ultra",
    category: { name: "Samsung" },
    author: "256 ГБ, серебристо-голубой",
    price: 96990,
    quantity: 3,
    image: image2,
    description: "Экран: 6,9″ AMOLED\nПроцессор: Snapdragon 8 Elite for Galaxy\nОсновные камеры: 200 + 50 + 50 + 10 Мп\nФронтальная камера: 12 Мп\nВес: 218 г"
  },
  {
    _id: "pixel9",
    title: "Google Pixel 9",
    category: { name: "Google" },
    author: "128 ГБ, мятный",
    price: 49990,
    quantity: 5,
    image: image3,
    description: "Экран: 6,3″ OLED\nПроцессор: Google Tensor G4\nОсновные камеры: 50 + 48 Мп\nФронтальная камера: 10,5 Мп\nВес: 198 г"
  },
  {
    _id: "mi14t",
    title: "Xiaomi 14T",
    category: { name: "Xiaomi" },
    author: "256 ГБ, титаново-синий",
    price: 32990,
    quantity: 11,
    image: image4,
    description: "Экран: 6,67″ AMOLED\nПроцессор: Dimensity 8300-Ultra\nОсновные камеры: 50 + 50 + 12 Мп\nФронтальная камера: 32 Мп\nВес: 195 г"
  },
  {
    _id: "iphone16pro",
    title: "iPhone 16 Pro",
    category: { name: "Apple" },
    author: "256 ГБ, песчаный титан",
    price: 94990,
    quantity: 4,
    image: image5,
    description: "Экран: 6,3″ OLED\nПроцессор: Apple A18 Pro\nОсновные камеры: 48 + 48 + 12 Мп\nФронтальная камера: 12 Мп\nВес: 199 г"
  },
  {
    _id: "s25",
    title: "Samsung Galaxy S25",
    category: { name: "Samsung" },
    author: "128 ГБ, тёмно-синий",
    price: 54990,
    quantity: 8,
    image: image6,
    description: "Экран: 6,2″ AMOLED\nПроцессор: Snapdragon 8 Elite for Galaxy\nОсновные камеры: 50 + 12 + 10 Мп\nФронтальная камера: 12 Мп\nВес: 162 г"
  },
  {
    _id: "pixel9pro",
    title: "Google Pixel 9 Pro",
    category: { name: "Google" },
    author: "256 ГБ, серо-зелёный",
    price: 74990,
    quantity: 6,
    image: image7,
    description: "Экран: 6,3″ OLED\nПроцессор: Google Tensor G4\nОсновные камеры: 50 + 48 + 48 Мп\nФронтальная камера: 42 Мп\nВес: 199 г"
  },
  {
    _id: "mi15",
    title: "Xiaomi 15",
    category: { name: "Xiaomi" },
    author: "512 ГБ, зелёный",
    price: 59990,
    quantity: 5,
    image: image8,
    description: "Экран: 6,36″ AMOLED\nПроцессор: Snapdragon 8 Elite\nОсновные камеры: 50 + 50 + 50 Мп\nФронтальная камера: 32 Мп\nВес: 191 г"
  }
];
