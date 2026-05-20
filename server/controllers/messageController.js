import imagekit from "../configs/imageKit.js";
import Chat from "../models/Chat.js";
import User from "../models/User.js";
import axios from "axios";
import openai from '../configs/openai.js'


// messageController.js - textMessageController
export const textMessageController = async (req, res) => {
    try {
        const userID = req.user._id

        if (req.user.credits < 1) {
            return res.json({ success: false, message: "You don't have enough credits" })
        }

        const { chatID, prompt } = req.body
        const chat = await Chat.findOne({ userID, _id: chatID })

        if (!chat) {
            return res.json({ success: false, message: "Chat not found" })
        }

        chat.messages.push({ role: "user", content: prompt, timestamp: Date.now(), isImage: false })

        // ✅ Build full history for context
        const history = chat.messages
            .filter(m => !m.isImage)
            .map(m => ({ role: m.role, content: m.content }))

        const { choices } = await openai.chat.completions.create({
            model: process.env.GROQ_TEXT_MODEL || "llama-3.3-70b-versatile",
            messages: history,  // ✅ send full history, not just prompt
        })

        const reply = { ...choices[0].message, timestamp: Date.now(), isImage: false }
        res.json({ success: true, reply })

        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({ _id: userID }, { $inc: { credits: -1 } })

    } catch (error) {
        const statusCode = error.status || error.response?.status
        const providerMessage = error.response?.data?.error?.message || error.message
        console.error("Text gen error:", error.response?.data || error.message)
        res.json({
            success: false,
            message: statusCode === 429
                ? "AI quota exceeded. Please check your Gemini billing/quota and try again."
                : providerMessage
        })
    }
}

 // Image Generation Message Controller
 export const imageMessageController = async (req, res) => {
    try {
        const userID = req.user._id;
        if(req.user.credits < 2){
            return res.json({success: false, message: "You don't have enough credits"})
        }

        const {prompt, chatID, isPublished = false} = req.body
        const chat = await Chat.findOne({userID, _id: chatID})

        chat.messages.push({role: "user", content: prompt, timestamp: Date.now(), isImage: false});

        const encodedPrompt = encodeURIComponent(prompt);

        // No API key needed, completely free
        const imageUrl = `https://image.pollinations.ai/prompt/${encodedPrompt}?width=800&height=800&nologo=true`;

        // Fetch the image
        const aiImageResponse = await axios.get(imageUrl, { responseType: "arraybuffer" });

        const base64Image = `data:image/png;base64,${Buffer.from(aiImageResponse.data, "binary").toString("base64")}`;

        // Upload to ImageKit as before
        const uploadResponse = await imagekit.upload({
            file: base64Image,
            fileName: `${Date.now()}.png`,
            folder: "QuickGPT"
        });

        const reply = {
            role: 'assistant',
            content: uploadResponse.url,
            timestamp: Date.now(),
            isImage: true,
            isPublished
        }

        res.json({success: true, reply})
        chat.messages.push(reply)
        await chat.save()
        await User.updateOne({_id: userID}, {$inc: {credits: -2}})

    } catch (error) {
        const providerMessage = error.response?.data?.error?.message || error.message
        const statusCode = error.status || error.response?.status

        // Temporarily log full Gemini error for debugging
        console.error("Image gen error:", error.response?.data || error.message);
        res.json({
            success: false,
            message:
                statusCode === 429
                    ? "Image provider quota exceeded. Please try again later or switch provider/API key."
                    : providerMessage
        });
    }
}