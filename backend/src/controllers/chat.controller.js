import * as chatService from '../services/chat.service.js';

export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Mesaj boş olamaz'
      });
    }

    // Kullanıcı rolü req.user'dan gelir (auth middleware'den)
    const userRole = req.user?.role || 'student';
    
    const chatResponse = chatService.getChatResponse(message.trim(), userRole);

    res.json({
      success: true,
      data: {
        response: chatResponse.response,
        suggestions: chatResponse.suggestions || []
      }
    });
  } catch (error) {
    next(error);
  }
};

