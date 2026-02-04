import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Users, Plus, LogIn } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import Header from '@/components/Header';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Rooms = () => {
  const navigate = useNavigate();
  const [rooms, setRooms] = useState([]);
  const [profile, setProfile] = useState(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showJoinDialog, setShowJoinDialog] = useState(false);
  const [createForm, setCreateForm] = useState({ roomName: '', ownerName: '' });
  const [joinForm, setJoinForm] = useState({ roomCode: '', userName: '' });

  useEffect(() => {
    fetchRooms();
    const profileId = localStorage.getItem('profileId');
    if (profileId) {
      fetchProfile(profileId);
    }
  }, []);

  const fetchProfile = async (profileId) => {
    try {
      const response = await axios.get(`${API}/profiles/${profileId}`);
      setProfile(response.data);
      setCreateForm({ ...createForm, ownerName: response.data.name });
      setJoinForm({ ...joinForm, userName: response.data.name });
    } catch (error) {
      console.error('Profil alınamadı:', error);
    }
  };

  const fetchRooms = async () => {
    try {
      const response = await axios.get(`${API}/rooms`);
      setRooms(response.data);
    } catch (error) {
      console.error('Odalar alınamadı:', error);
    }
  };

  const handleCreateRoom = async () => {
    if (!createForm.roomName.trim() || !createForm.ownerName.trim()) {
      alert('Oda adı ve isim boş olamaz');
      return;
    }

    try {
      const response = await axios.post(`${API}/rooms`, {
        room_name: createForm.roomName,
        owner_name: createForm.ownerName,
        owner_profile_id: profile?.id || null
      });
      setShowCreateDialog(false);
      navigate(`/room/${response.data.room_code}`, {
        state: { userName: createForm.ownerName, userField: profile?.field }
      });
    } catch (error) {
      console.error('Oda oluşturulamadı:', error);
      alert('Bir hata oluştu, lütfen tekrar deneyin');
    }
  };

  const handleJoinRoom = async () => {
    if (!joinForm.roomCode.trim() || !joinForm.userName.trim()) {
      alert('Oda kodu ve isim boş olamaz');
      return;
    }

    try {
      await axios.get(`${API}/rooms/${joinForm.roomCode}`);
      setShowJoinDialog(false);
      navigate(`/room/${joinForm.roomCode}`, {
        state: { userName: joinForm.userName, userField: profile?.field }
      });
    } catch (error) {
      console.error('Oda bulunamadı:', error);
      alert('Oda bulunamadı, lütfen kodu kontrol edin');
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 md:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-6xl mx-auto"
        >
          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-2" data-testid="rooms-title">
                Online Odalar
              </h1>
              <p className="text-text-secondary">Birlikte çalışarak motivasyonunu artır</p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="grid md:grid-cols-2 gap-4 mb-8">
            <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
              <DialogTrigger asChild>
                <Button
                  className="bg-primary hover:bg-primary-hover text-white rounded-2xl p-8 text-lg font-medium shadow-soft hover:shadow-hover transition-all h-auto"
                  data-testid="create-room-dialog-btn"
                >
                  <Plus className="w-6 h-6 mr-2" />
                  Oda Oluştur
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="create-room-dialog">
                <DialogHeader>
                  <DialogTitle>Yeni Oda Oluştur</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="roomName">Oda Adı *</Label>
                    <Input
                      id="roomName"
                      value={createForm.roomName}
                      onChange={(e) => setCreateForm({ ...createForm, roomName: e.target.value })}
                      placeholder="ör: Matematik Çalışma Odası"
                      data-testid="create-room-name-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="ownerName">Adınız *</Label>
                    <Input
                      id="ownerName"
                      value={createForm.ownerName}
                      onChange={(e) => setCreateForm({ ...createForm, ownerName: e.target.value })}
                      placeholder="Adınızı girin"
                      data-testid="create-room-owner-input"
                    />
                  </div>
                  <Button
                    onClick={handleCreateRoom}
                    className="w-full bg-primary hover:bg-primary-hover text-white rounded-full"
                    data-testid="create-room-submit-btn"
                  >
                    Oda Oluştur
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            <Dialog open={showJoinDialog} onOpenChange={setShowJoinDialog}>
              <DialogTrigger asChild>
                <Button
                  variant="outline"
                  className="rounded-2xl p-8 text-lg font-medium h-auto border-2"
                  data-testid="join-room-dialog-btn"
                >
                  <LogIn className="w-6 h-6 mr-2" />
                  Odaya Katıl
                </Button>
              </DialogTrigger>
              <DialogContent data-testid="join-room-dialog">
                <DialogHeader>
                  <DialogTitle>Odaya Katıl</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 mt-4">
                  <div>
                    <Label htmlFor="roomCode">Oda Kodu *</Label>
                    <Input
                      id="roomCode"
                      value={joinForm.roomCode}
                      onChange={(e) => setJoinForm({ ...joinForm, roomCode: e.target.value.toUpperCase() })}
                      placeholder="ör: ABC123"
                      data-testid="join-room-code-input"
                    />
                  </div>
                  <div>
                    <Label htmlFor="userName">Adınız *</Label>
                    <Input
                      id="userName"
                      value={joinForm.userName}
                      onChange={(e) => setJoinForm({ ...joinForm, userName: e.target.value })}
                      placeholder="Adınızı girin"
                      data-testid="join-room-user-input"
                    />
                  </div>
                  <Button
                    onClick={handleJoinRoom}
                    className="w-full bg-primary hover:bg-primary-hover text-white rounded-full"
                    data-testid="join-room-submit-btn"
                  >
                    Katıl
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>

          {/* Active Rooms List */}
          <div>
            <h2 className="text-xl font-heading font-semibold text-text-primary mb-4">Aktif Odalar</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {rooms.length === 0 ? (
                <div className="col-span-full text-center py-12 text-text-secondary">
                  Henüz oda yok. İlk oluşturan siz olun!
                </div>
              ) : (
                rooms.map((room) => (
                  <motion.div
                    key={room.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="bg-white border border-border/60 rounded-xl p-6 hover:border-primary/20 transition-colors shadow-card"
                    data-testid="room-card"
                  >
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                        <Users className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-text-primary truncate" data-testid="room-name">
                          {room.room_name}
                        </h3>
                        <p className="text-sm text-text-secondary">Oluşturan: {room.owner_name}</p>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="text-sm">
                        <span className="font-mono font-semibold text-primary" data-testid="room-code">{room.room_code}</span>
                      </div>
                      <Button
                        size="sm"
                        onClick={() => {
                          setJoinForm({ ...joinForm, roomCode: room.room_code });
                          setShowJoinDialog(true);
                        }}
                        className="bg-primary/10 text-primary hover:bg-primary/20 rounded-full"
                        data-testid="quick-join-btn"
                      >
                        Katıl
                      </Button>
                    </div>
                  </motion.div>
                ))
              )}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Rooms;