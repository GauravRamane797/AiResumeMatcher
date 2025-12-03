import { useState, useRef } from "react";
import "../chatbox.css";

type Msg = { id: string; role: "user" | "assistant" | "system"; text: string };

// ✅ ALWAYS safe API URL (fixes the "undefined/chat" bug)
const API_BASE =
    import.meta.env.VITE_API_BASE || "http://localhost:3001/api";

export default function ChatBox({
    enabled,
    sessionId,
}: {
    enabled: boolean;
    sessionId: string | null;
}) {
    const [messages, setMessages] = useState<Msg[]>([
        {
            id: "sys-1",
            role: "system",
            text: enabled
                ? "Chat enabled."
                : "Chat is disabled until Analyze Match completes.",
        },
    ]);

    const [input, setInput] = useState("");
    const scrollRef = useRef<HTMLDivElement | null>(null);

    const push = (m: Msg) => {
        setMessages((prev) => [...prev, m]);
        setTimeout(() => {
            scrollRef.current?.scrollTo({
                top: scrollRef.current.scrollHeight,
                behavior: "smooth",
            });
        }, 50);
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        if (!enabled || !sessionId) return;

        const userText = input;
        push({ id: Date.now().toString(), role: "user", text: userText });
        setInput("");

        try {
            console.log("CHAT API URL =", `${API_BASE}/chat`);

            const res = await fetch(`${API_BASE}/chat`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ sessionId, question: userText })
            });
            // Prevent JSON parse crash if response is empty / failed
            let data: any = {};
            try {
                data = await res.json();
            } catch {
                data = { answer: "Chat service returned no data." };
            }

            if (!res.ok) {
                push({
                    id: Date.now().toString(),
                    role: "system",
                    text: `Error: ${data.error || "Chat failed"}`,
                });
            } else {
                push({
                    id: Date.now().toString(),
                    role: "assistant",
                    text: data.answer || "No answer",
                });
            }
        } catch (err) {
            console.error("CHAT REQUEST ERROR:", err);
            push({
                id: Date.now().toString(),
                role: "system",
                text: "Chat request failed. Check backend console.",
            });
        }
    };

    return (
        <div className="chat-wrapper">
            <div className="chat-title">AI Assistant</div>

            <div className="chat-window" ref={scrollRef}>
                {messages.map((m) => (
                    <div key={m.id} className={`chat-bubble ${m.role}`}>
                        <div className="bubble">{m.text}</div>
                    </div>
                ))}
            </div>

            <div className="chat-input-box">
                <input
                    className="chat-input"
                    placeholder={enabled ? "Ask something..." : "Chat disabled"}
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    disabled={!enabled}
                />
                <button
                    className="send-btn"
                    onClick={handleSend}
                    disabled={!enabled}
                >
                    ➤
                </button>
            </div>
        </div>
    );
}
