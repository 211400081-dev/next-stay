import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, X, Bot, User, Minimize2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import api from '../../services/api';
import './ChatBot.css';

const ChatBot = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [messages, setMessages] = useState([
        { role: 'model', text: 'Hello! I am your Next-Stay digital receptionist. How can I assist you today?' }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim() || isLoading) return;

        const userMsg = input.trim();
        setInput('');
        setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
        setIsLoading(true);

        try {
            // Prepare history for API (excluding the first system-like message)
            const history = messages.slice(1).map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text }]
            }));

            const response = await api.post('/ai/chat', {
                message: userMsg,
                history: history
            });

            setMessages(prev => [...prev, { role: 'model', text: response.data.response }]);
        } catch (error) {
            setMessages(prev => [...prev, { role: 'model', text: "Sorry, I'm having trouble connecting. Please try again later." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatbot-container">
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0, opacity: 0 }}
                        onClick={() => setIsOpen(true)}
                        className="chatbot-toggle-btn"
                    >
                        <MessageSquare size={24} />
                        <span className="chatbot-tooltip">Need Help? Ask me!</span>
                    </motion.button>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ y: 100, opacity: 0, scale: 0.8 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 100, opacity: 0, scale: 0.8 }}
                        className="chatbot-window"
                    >
                        {/* Header */}
                        <div className="chatbot-header">
                            <div className="chatbot-header-info">
                                <div className="chatbot-avatar pulse">
                                    <Bot size={20} color="white" />
                                </div>
                                <div>
                                    <h4>Next-Stay Assistant</h4>
                                    <span className="status-online">Online</span>
                                </div>
                            </div>
                            <div className="chatbot-header-actions">
                                <button onClick={() => setIsOpen(false)} className="chatbot-close-btn">
                                    <Minimize2 size={18} />
                                </button>
                            </div>
                        </div>

                        {/* Messages Area */}
                        <div className="chatbot-messages">
                            {messages.map((msg, index) => (
                                <div key={index} className={`message-wrapper ${msg.role === 'user' ? 'user' : 'bot'}`}>
                                    <div className="message-bubble">
                                        {msg.text}
                                    </div>
                                    <span className="message-role">
                                        {msg.role === 'user' ? <User size={12} /> : <Bot size={12} />}
                                        {msg.role === 'user' ? 'You' : 'Assistant'}
                                    </span>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="message-wrapper bot">
                                    <div className="message-bubble typing-dots">
                                        <span></span><span></span><span></span>
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <form onSubmit={handleSend} className="chatbot-input-area">
                            <input
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder="Type your message..."
                                disabled={isLoading}
                            />
                            <button type="submit" disabled={!input.trim() || isLoading}>
                                <Send size={18} />
                            </button>
                        </form>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default ChatBot;
