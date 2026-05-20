import mongoose from "mongoose";
import Chat from "./models/Chat.js";
import "dotenv/config";
import axios from "axios";

await mongoose.connect(process.env.MONGODB_URI);

const chats = await Chat.find(
  { "messages.isImage": true },
  { messages: 1 }
);

const brokenUrls = new Set();

for (const chat of chats) {
  for (const message of chat.messages) {
    if (!message.isImage || !message.content) continue;
    const url = String(message.content);

    if (!/^https:\/\/ik\.imagekit\.io\//.test(url)) {
      brokenUrls.add(url);
      continue;
    }

    try {
      const response = await axios.get(url, {
        responseType: "stream",
        timeout: 8000,
        maxRedirects: 5,
        validateStatus: () => true,
      });

      if (response.status >= 400) {
        brokenUrls.add(url);
      }
      response.data.destroy();
    } catch {
      brokenUrls.add(url);
    }
  }
}

if (brokenUrls.size === 0) {
  console.log("No broken image URLs found.");
  await mongoose.disconnect();
  process.exit(0);
}

const urlsToDelete = Array.from(brokenUrls);
const result = await Chat.updateMany(
  {},
  {
    $pull: {
      messages: {
        isImage: true,
        content: { $in: urlsToDelete },
      },
    },
  }
);

console.log("Broken URLs removed:", urlsToDelete.length);
console.log("Chats updated:", result.modifiedCount);
await mongoose.disconnect();
