import Groq from "groq-sdk";
import dotenv from 'dotenv';

dotenv.config();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

/**
 * Analyzes a guest review for sentiment and specific feedback categories.
 */
export const analyzeReview = async (reviewText) => {
    try {
        if (!process.env.GROQ_API_KEY) {
            console.warn("Groq API Key missing. Skipping AI analysis.");
            return null;
        }

        const prompt = `
            Analyze the following hotel guest review. 
            Return the result ONLY as a JSON object with these keys:
            - sentiment: "Positive", "Negative", or "Neutral"
            - tags: An array of short strings representing the categories mentioned (e.g., "Food", "Cleanliness", "Staff", "Price", "Location").
            - summary: A very short, 1-sentence executive summary of the feedback.

            Review Text: "${reviewText}"
        `;

        const chatCompletion = await groq.chat.completions.create({
            messages: [{ role: "user", content: prompt }],
            model: "llama-3.3-70b-versatile",
            response_format: { type: "json_object" }
        });

        const text = chatCompletion.choices[0].message.content;
        return JSON.parse(text);
    } catch (error) {
        console.error("Groq Analysis Error:", error);
        return null;
    }
};

/**
 * Generates a chat response based on user message and hotel context.
 */
export const getChatResponse = async (userMessage, history = [], context = {}) => {
    try {
        if (!process.env.GROQ_API_KEY) {
            return "Receptionist service is currently offline. Please try again later.";
        }

        const systemPrompt = `
            You are the friendly and professional digital receptionist of ${context.hotelName || 'Next-Stay'}. 
            Your goal is to assist guests with information and help them book a stay.

            ### CURRENT HOTEL DATA:
            - Contact: ${context.phone || 'N/A'}, ${context.email || 'N/A'}
            - Policies: Check-in at ${context.checkIn || '14:00'}, Check-out at ${context.checkOut || '11:00'}. 
            - Available Room Classes: ${context.rooms || 'Information unavailable'}
            - Tax Rate: ${context.taxRate || 16}%
            - Features: Stripe Payments, PKR Currency.

            ### INSTRUCTIONS:
            - Be concise but helpful.
            - If a user asks for prices, mention the PKR currency.
            - If a user is ready to book, guide them to the 'Rooms' page.
            - Do not invent information not provided in the context.
            - Use Urdu and English (Roman Urdu is fine) as per the user's preference.
        `;

        // Format history for Groq
        const groqMessages = [
            { role: "system", content: systemPrompt },
            ...history.map(h => ({
                role: h.role === 'model' ? 'assistant' : 'user',
                content: h.parts[0].text
            })),
            { role: "user", content: userMessage }
        ];

        const chatCompletion = await groq.chat.completions.create({
            messages: groqMessages,
            model: "llama-3.3-70b-versatile",
            temperature: 0.7,
            max_tokens: 1024,
        });

        return chatCompletion.choices[0].message.content;
    } catch (error) {
        console.error("Groq Chatbot Error:", error);
        return `I'm having trouble connecting (Groq Error: ${error.message}). Please try again in a moment.`;
    }
};
