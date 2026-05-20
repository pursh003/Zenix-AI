import Chat from "../models/Chat.js";


 // API Controller for creating a new chat
 export const createChat = async (req, res) => {
    try {
        const userID = req.user._id

        const chatData =  {
            userID,
            messages: [],
            name: "New Chat",
            userName: req.user.name
        }

        await Chat.create(chatData)
        res.json({success: true, message: "Chat created"})
    } catch (error) {
        res.json({success: false,  message: error.message });
    }
 }

  // API Controller for getting all chats
  export const getChats = async (req, res) => {
    try {
        const userID = req.user._id
        const chats = await Chat.find({userID}).sort({ updatedAt: -1 })
       
        res.json({success: true, chats})
    } catch (error) {
        res.json({success: false,  message: error.message });
    }
 }

 // API Controller for deleting a chat
 export const deleteChat = async (req, res) => {
    try {
        const userID = req.user._id
        const {chatID} = req.body

        await Chat.deleteOne({_id: chatID, userID})
       
        res.json({success: true, message: "Chat Deleted"})
    } catch (error) {
        res.json({success: false,  message: error.message });
    }
 }