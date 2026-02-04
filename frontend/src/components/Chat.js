import { useState, useEffect, useRef } from 'react';
import { Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { db, isConfigured } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp } from 'firebase/firestore';

const Chat = ({ roomCode, userName, userField }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (!isConfigured || !db) {
      console.warn('Firebase yapılandırılmamış, chat çalışmayacak');
      return;
    }

    const q = query(
      collection(db, `rooms/${roomCode}/messages`),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const msgs = [];
      snapshot.forEach((doc) => {
        msgs.push({ id: doc.id, ...doc.data() });
      });
      setMessages(msgs);
    });

    return () => unsubscribe();
  }, [roomCode]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !isConfigured || !db) return;

    try {
      await addDoc(collection(db, `rooms/${roomCode}/messages`), {
        text: newMessage,
        userName: userName,
        userField: userField || null,
        timestamp: serverTimestamp()
      });
      setNewMessage('');
    } catch (error) {
      console.error('Mesaj gönderilemedi:', error);
    }
  };

  if (!isConfigured) {
    return (
      <div className="bg-white rounded-2xl border border-border/60 p-6" data-testid="chat-disabled">
        <p className="text-text-secondary text-center">
          Chat özelliği şu anda kullanılamıyor. Firebase yapılandırması gerekiyor.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-border/60 flex flex-col h-[500px]" data-testid="chat-component">
      <div className="p-4 border-b border-border">
        <h3 className="font-heading font-semibold text-lg" data-testid="chat-title">Sohbet</h3>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3" data-testid="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className="flex flex-col" data-testid="chat-message">
            <div className="flex items-center gap-2">
              <span className="font-medium text-sm text-primary" data-testid="message-user-name">
                {msg.userName}
              </span>
              {msg.userField && (
                <span className="text-xs text-text-secondary" data-testid="message-user-field">
                  ({msg.userField})
                </span>
              )}
            </div>
            <div className="text-text-primary" data-testid="message-text">{msg.text}</div>
          </div>
        ))}
        <div ref={messagesEndRef} />
      </div>

      <form onSubmit={handleSend} className="p-4 border-t border-border" data-testid="chat-form">
        <div className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Mesaj yaz..."
            className="flex-1"
            data-testid="chat-input"
          />
          <Button
            type="submit"
            disabled={!newMessage.trim()}
            className="bg-primary hover:bg-primary-hover text-white rounded-full px-6"
            data-testid="chat-send-btn"
          >
            <Send className="w-4 h-4" />
          </Button>
        </div>
      </form>
    </div>
  );
};

export default Chat;