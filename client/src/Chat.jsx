import { useEffect, useRef, useState } from "react";
import { Client } from "@stomp/stompjs";
import SockJS from "sockjs-client";
import "./App.css";

export default function Chat() {
    const [name, setName] = useState("");
    const [joined, setJoined] = useState(false);
    const [connected, setConnected] = useState(false);
    const [messages, setMessages] = useState([]);
    const [input, setInput] = useState("");

    const clientRef = useRef(null);
    const messagesEndRef = useRef(null);

    // Auto-scroll to bottom
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages]);

    useEffect(() => {
        if (!joined || !name.trim()) return;

        const client = new Client({
            webSocketFactory: () => new SockJS("http://localhost:8080/ws"),
            onConnect: () => {
                setConnected(true);
                client.subscribe("/topic/channel1", (stompMessage) => {
                    const body = JSON.parse(stompMessage.body);
                    setMessages((prev) => [...prev, body]);
                });

                client.publish({
                    destination: "/app/chat",
                    body: JSON.stringify({
                        sender: name,
                        content: "joined the chat",
                        type: "JOIN",
                    }),
                });
            },
            onDisconnect: () => setConnected(false),
        });

        client.activate();
        clientRef.current = client;

        return () => client.deactivate();
    }, [joined, name]);

    const send = () => {
        if (!input.trim()) return;
        if (!clientRef.current?.connected) return;

        clientRef.current.publish({
            destination: "/app/chat",
            body: JSON.stringify({
                sender: name,
                content: input,
                type: "CHAT",
            }),
        });
        setInput("");
    };

    // Get initials for avatar
    const getInitials = (name) => {
        return name
            .split(" ")
            .map((n) => n[0])
            .join("")
            .toUpperCase()
            .slice(0, 2);
    };

    // Get avatar color based on name
    const getAvatarColor = (name) => {
        const colors = [
            "#4285F4", "#34A853", "#FBBC05", "#EA4335",
            "#9C27B0", "#00BCD4", "#FF9800", "#795548"
        ];
        let hash = 0;
        for (let i = 0; i < name.length; i++) {
            hash = name.charCodeAt(i) + ((hash << 5) - hash);
        }
        return colors[Math.abs(hash) % colors.length];
    };

    // Get current time
    const getCurrentTime = () => {
        const now = new Date();
        return now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    };

    // --- JOIN SCREEN ---
    if (!joined) {
        return (
            <div className="messenger-container">
                <div className="messenger-header">
                    <div className="header-icon">💬</div>
                    <h3>Start Chatting</h3>
                </div>
                <div className="join-screen">
                    <div className="avatar-large">
                        {name ? getInitials(name) : "?"}
                    </div>
                    <input
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Enter your name"
                        className="messenger-input"
                    />
                    <button 
                        disabled={!name.trim()} 
                        onClick={() => setJoined(true)}
                        className="messenger-btn"
                    >
                        Start Chatting
                    </button>
                </div>
            </div>
        );
    }

    // --- CHAT SCREEN ---
    return (
        <div className="messenger-container">
            {/* Header */}
            <div className="messenger-header">
                <div className="header-avatar">
                    <span>{getInitials(name)}</span>
                </div>
                <div className="header-info">
                    <h3>Group Chat</h3>
                    <span className={`status-dot ${connected ? 'online' : 'offline'}`}>
                        {connected ? "Active now" : "Offline"}
                    </span>
                </div>
                <div className="header-actions">
                    <button className="icon-btn">🔍</button>
                    <button className="icon-btn">⋮</button>
                </div>
            </div>

            {/* Messages */}
            <div className="messenger-messages">
                {messages.map((m, i) => (
                    <div key={i} className={`message-row ${m.sender === name ? 'sent' : 'received'}`}>
                        <div className="message-avatar">
                            <span>{getInitials(m.sender)}</span>
                        </div>
                        <div className={`message-bubble ${m.sender === name ? 'sent' : 'received'}`}>
                            {m.type === "JOIN" ? (
                                <span className="system-message">{m.content}</span>
                            ) : (
                                <>
                                    <span className="message-sender">{m.sender}</span>
                                    <span className="message-text">{m.content}</span>
                                    <span className="message-time">{getCurrentTime()}</span>
                                </>
                            )}
                        </div>
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="messenger-input-area">
                <button className="icon-btn">😊</button>
                <button className="icon-btn">📎</button>
                <input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && send()}
                    placeholder="Type a message..."
                    className="messenger-input"
                />
                <button onClick={send} className="messenger-send-btn">
                    {input.trim() ? "Send" : "🎤"}
                </button>
            </div>
        </div>
    );
}