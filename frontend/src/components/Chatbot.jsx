// src/components/Chatbot.jsx
import React, { useState } from 'react';
import axios from 'axios';

function Chatbot() {
    const [messages, setMessages] = useState([
        { from: 'bot', text: "Hello! Ask me any questions about your uploaded health records." }
    ]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSend = async (e) => {
        e.preventDefault();
        if (!input.trim()) return;

        const userMessage = { from: 'user', text: input };
        setMessages(prev => [...prev, userMessage]);
        setInput('');
        setIsLoading(true);

        try {
            const token = localStorage.getItem('token');
            // --- THIS IS THE FIX ---
            // The IP address has been corrected to 127.0.0.1
            const response = await axios.post('http://127.0.0.1:8000/chat',
                { question: input },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            // --- END OF FIX ---
            const botMessage = { from: 'bot', text: response.data.answer };
            setMessages(prev => [...prev, botMessage]);
        } catch (error) {
            console.error("Chat error:", error);
            const errorMessage = { from: 'bot', text: "Sorry, I'm having trouble connecting." };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="chatbot-container">
            <div className="chatbot-messages">
                {messages.map((msg, index) => (
                    <div key={index} className={`message ${msg.from}`}>
                        {msg.text}
                    </div>
                ))}
                {isLoading && <div className="message bot">Thinking...</div>}
            </div>
            <form onSubmit={handleSend} className="chatbot-input-form">
                <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="e.g., What was my blood pressure in the last report?"
                    disabled={isLoading}
                />
                <button type="submit" className="btn btn-primary" disabled={isLoading}>Send</button>
            </form>
        </div>
    );
}

export default Chatbot;