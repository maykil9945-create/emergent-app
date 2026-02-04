import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sparkles, ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import Header from '@/components/Header';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CreateProgram = () => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    goal: '',
    daily_hours: '',
    weekly_days: 5
  });

  const handleNext = () => {
    if (step === 1 && !formData.goal) {
      alert('Lütfen hedef seçin');
      return;
    }
    if (step === 2 && !formData.daily_hours) {
      alert('Lütfen günlük çalışma süresi seçin');
      return;
    }
    if (step < 3) {
      setStep(step + 1);
    } else {
      handleGenerate();
    }
  };

  const handleGenerate = async () => {
    const profileId = localStorage.getItem('profileId');
    if (!profileId) {
      navigate('/profile');
      return;
    }

    setLoading(true);
    try {
      await axios.post(`${API}/programs/generate`, {
        profile_id: profileId,
        ...formData
      });
      navigate('/dashboard');
    } catch (error) {
      console.error('Program oluşturulamadı:', error);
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
          className="max-w-2xl mx-auto"
        >
          <div className="bg-white rounded-2xl border border-border/60 shadow-card p-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-primary" />
              </div>
              <div>
                <h1 className="text-2xl font-heading font-semibold text-text-primary" data-testid="create-program-title">
                  Program Oluştur
                </h1>
                <p className="text-text-secondary">Adım {step} / 3</p>
              </div>
            </div>

            {/* Step 1: Goal */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-text-primary font-medium mb-4 block text-lg">
                    Hedefiniz nedir?
                  </Label>
                  <RadioGroup
                    value={formData.goal}
                    onValueChange={(value) => setFormData({ ...formData, goal: value })}
                    data-testid="goal-radio-group"
                  >
                    <div className="space-y-3">
                      {['TYT', 'AYT', 'TYT + AYT'].map((option) => (
                        <div
                          key={option}
                          className="flex items-center space-x-3 p-4 border-2 border-border rounded-xl hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <RadioGroupItem value={option} id={option} data-testid={`goal-${option}`} />
                          <Label htmlFor={option} className="cursor-pointer font-medium flex-1">
                            {option}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              </div>
            )}

            {/* Step 2: Daily Hours */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-text-primary font-medium mb-4 block text-lg">
                    Günlük ne kadar çalışmak istersiniz?
                  </Label>
                  <RadioGroup
                    value={formData.daily_hours}
                    onValueChange={(value) => setFormData({ ...formData, daily_hours: value })}
                    data-testid="daily-hours-radio-group"
                  >
                    <div className="space-y-3">
                      {['1-2', '2-4', '4+'].map((option) => (
                        <div
                          key={option}
                          className="flex items-center space-x-3 p-4 border-2 border-border rounded-xl hover:border-primary/50 transition-colors cursor-pointer"
                        >
                          <RadioGroupItem value={option} id={`hours-${option}`} data-testid={`hours-${option}`} />
                          <Label htmlFor={`hours-${option}`} className="cursor-pointer font-medium flex-1">
                            {option} saat
                          </Label>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                </div>
              </div>
            )}

            {/* Step 3: Weekly Days */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <Label className="text-text-primary font-medium mb-4 block text-lg">
                    Haftada kaç gün çalışacaksınız?
                  </Label>
                  <div className="grid grid-cols-7 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7].map((day) => (
                      <button
                        key={day}
                        type="button"
                        onClick={() => setFormData({ ...formData, weekly_days: day })}
                        className={`h-14 rounded-xl font-semibold transition-all ${
                          formData.weekly_days === day
                            ? 'bg-primary text-white shadow-soft'
                            : 'bg-background-subtle text-text-primary hover:bg-primary/10'
                        }`}
                        data-testid={`weekly-day-${day}`}
                      >
                        {day}
                      </button>
                    ))}
                  </div>
                  <p className="text-text-secondary text-sm mt-3">
                    Seçili: <span className="font-semibold text-primary">{formData.weekly_days} gün</span>
                  </p>
                </div>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex gap-3 mt-8">
              {step > 1 && (
                <Button
                  onClick={() => setStep(step - 1)}
                  variant="outline"
                  className="rounded-full px-6 py-6"
                  data-testid="back-btn"
                >
                  <ArrowLeft className="w-5 h-5 mr-2" />
                  Geri
                </Button>
              )}
              <Button
                onClick={handleNext}
                disabled={loading}
                className="flex-1 bg-primary hover:bg-primary-hover text-white rounded-full px-8 py-6 text-lg font-medium shadow-soft hover:shadow-hover transition-all"
                data-testid="next-btn"
              >
                {loading ? 'Oluşturuluyor...' : (
                  <>
                    {step === 3 ? 'Program Oluştur' : 'Devam Et'}
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default CreateProgram;