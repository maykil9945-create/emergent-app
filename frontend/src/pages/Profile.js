import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { User, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import Header from '@/components/Header';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Profile = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [field, setField] = useState('');
  const [loading, setLoading] = useState(false);
  const [existingProfile, setExistingProfile] = useState(null);

  useEffect(() => {
    const profileId = localStorage.getItem('profileId');
    if (profileId) {
      fetchProfile(profileId);
    }
  }, []);

  const fetchProfile = async (profileId) => {
    try {
      const response = await axios.get(`${API}/profiles/${profileId}`);
      setExistingProfile(response.data);
      setName(response.data.name);
      setField(response.data.field || '');
    } catch (error) {
      console.error('Profil alınamadı:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      alert('İsim boş olamaz');
      return;
    }

    setLoading(true);
    try {
      if (existingProfile) {
        // Güncelle
        await axios.put(`${API}/profiles/${existingProfile.id}`, {
          name: name.trim(),
          field: field || null
        });
        navigate('/create-program');
      } else {
        // Yeni profil oluştur
        const response = await axios.post(`${API}/profiles`, {
          name: name.trim(),
          field: field || null
        });
        localStorage.setItem('profileId', response.data.id);
        navigate('/create-program');
      }
    } catch (error) {
      console.error('Profil kaydedilemedi:', error);
      alert('Bir hata oluştu, lütfen tekrar deneyin');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 md:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-xl mx-auto"
        >
          <div className="bg-white rounded-2xl border border-border/60 shadow-card p-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-semibold text-text-primary" data-testid="profile-title">
                  {existingProfile ? 'Profilini Güncelle' : 'Profil Oluştur'}
                </h1>
                <p className="text-text-secondary">Bilgilerini girerek başlayalım</p>
              </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <Label htmlFor="name" className="text-text-primary font-medium mb-2 block">
                  İsim *
                </Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Adınızı girin"
                  className="h-12"
                  data-testid="profile-name-input"
                />
              </div>

              <div>
                <Label className="text-text-primary font-medium mb-3 block">
                  Alan (Opsiyonel)
                </Label>
                <RadioGroup value={field} onValueChange={setField} data-testid="profile-field-radio">
                  <div className="space-y-3">
                    {['Sayısal', 'EA', 'Sözel'].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <RadioGroupItem value={option} id={option} data-testid={`field-option-${option}`} />
                        <Label htmlFor={option} className="cursor-pointer font-normal">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </RadioGroup>
              </div>

              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-primary hover:bg-primary-hover text-white rounded-full px-8 py-6 text-lg font-medium shadow-soft hover:shadow-hover transition-all"
                data-testid="profile-submit-btn"
              >
                {loading ? 'Kaydediliyor...' : (
                  <>
                    Devam Et
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </form>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Profile;