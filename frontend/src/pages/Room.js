import { useState, useEffect } from 'react';
import { useParams, useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, ArrowLeft, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import Header from '@/components/Header';
import Timer from '@/components/Timer';
import Chat from '@/components/Chat';
import axios from 'axios';
import { db, isConfigured } from '@/lib/firebase';
import { doc, setDoc, onSnapshot } from 'firebase/firestore';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Room = () => {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [room, setRoom] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [copied, setCopied] = useState(false);
  const userName = location.state?.userName || 'Anonim';
  const userField = location.state?.userField || null;

  useEffect(() => {
    fetchRoom();
  }, [roomCode]);

  useEffect(() => {
    if (!isConfigured || !db) {
      console.warn('Firebase yapılandırılmamış, katılımcı sistemi çalışmayacak');
      return;
    }

    // Katılımcıyı Firebase'e ekle
    const participantId = `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    const participantRef = doc(db, `rooms/${roomCode}/participants`, participantId);
    
    setDoc(participantRef, {
      name: userName,
      field: userField,
      joinedAt: new Date().toISOString()
    });

    // Katılımcıları dinle
    const roomParticipantsRef = doc(db, 'rooms', roomCode);
    const unsubscribe = onSnapshot(
      doc(db, `rooms/${roomCode}/participants`, participantId),
      () => {
        // Dummy listener to keep participant alive
      }
    );

    // Tüm katılımcıları dinle
    const participantsUnsubscribe = onSnapshot(
      doc(db, 'rooms', roomCode),
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const data = docSnapshot.data();
          setParticipants(data.participants || []);
        }
      }
    );

    return () => {
      unsubscribe();
      participantsUnsubscribe();
    };
  }, [roomCode, userName, userField]);

  const fetchRoom = async () => {
    try {
      const response = await axios.get(`${API}/rooms/${roomCode}`);
      setRoom(response.data);
    } catch (error) {
      console.error('Oda alınamadı:', error);
      alert('Oda bulunamadı');
      navigate('/rooms');
    }
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (!room) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 md:px-8 py-12 text-center">
          <p className="text-text-secondary">Yükleniyor...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 md:px-8 py-8">
        {/* Room Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between mb-4">
            <Button
              onClick={() => navigate('/rooms')}
              variant="ghost"
              className="rounded-full"
              data-testid="back-to-rooms-btn"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Odalara Dön
            </Button>
            
            <div className="flex items-center gap-2">
              <span className="text-text-secondary">Oda Kodu:</span>
              <div className="flex items-center gap-2 bg-primary/10 px-4 py-2 rounded-full">
                <span className="font-mono font-semibold text-primary" data-testid="room-code-display">{roomCode}</span>
                <button onClick={handleCopyCode} className="hover:scale-110 transition-transform" data-testid="copy-code-btn">
                  {copied ? <Check className="w-4 h-4 text-status-success" /> : <Copy className="w-4 h-4 text-primary" />}
                </button>
              </div>
            </div>
          </div>

          <h1 className="text-3xl font-heading font-bold text-text-primary" data-testid="room-title">
            {room.room_name}
          </h1>
          <p className="text-text-secondary">Oluşturan: {room.owner_name}</p>
        </motion.div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Timer Section - Large */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-white rounded-2xl border border-border/60 shadow-card p-8 flex items-center justify-center min-h-[400px]"
            data-testid="timer-section"
          >
            <Timer roomCode={roomCode} />
          </motion.div>

          {/* Participants Sidebar */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-border/60 shadow-card p-6"
            data-testid="participants-section"
          >
            <div className="flex items-center gap-2 mb-4">
              <Users className="w-5 h-5 text-primary" />
              <h3 className="font-heading font-semibold text-lg">Katılımcılar</h3>
            </div>
            
            <div className="space-y-3" data-testid="participants-list">
              {/* Always show current user */}
              <div className="flex items-center gap-3 p-3 bg-background-subtle rounded-lg" data-testid="participant-item">
                <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-white font-semibold">
                  {userName.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <div className="font-medium text-text-primary" data-testid="participant-name">{userName} (Siz)</div>
                  {userField && <div className="text-xs text-text-secondary" data-testid="participant-field">{userField}</div>}
                </div>
              </div>

              {!isConfigured && (
                <p className="text-xs text-text-secondary text-center py-4">
                  Firebase yapılandırması gerekiyor
                </p>
              )}
            </div>
          </motion.div>

          {/* Chat Section - Full Width */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3"
          >
            <Chat roomCode={roomCode} userName={userName} userField={userField} />
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Room;