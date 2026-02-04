import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Plus, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Header from '@/components/Header';
import ProgramItem from '@/components/ProgramItem';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const Dashboard = () => {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showAddTask, setShowAddTask] = useState(false);
  const [newTask, setNewTask] = useState({
    subject: '',
    topic: '',
    duration_minutes: 30,
    day: 0
  });

  useEffect(() => {
    const profileId = localStorage.getItem('profileId');
    if (!profileId) {
      navigate('/profile');
      return;
    }
    fetchData(profileId);
  }, [navigate]);

  const fetchData = async (profileId) => {
    try {
      const [profileRes, tasksRes] = await Promise.all([
        axios.get(`${API}/profiles/${profileId}`),
        axios.get(`${API}/programs/${profileId}`)
      ]);
      setProfile(profileRes.data);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Veri alınamadı:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await axios.put(`${API}/programs/tasks/${taskId}`, updates);
      const profileId = localStorage.getItem('profileId');
      const tasksRes = await axios.get(`${API}/programs/${profileId}`);
      setTasks(tasksRes.data);
    } catch (error) {
      console.error('Görev güncellenemedi:', error);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (!window.confirm('Bu görevi silmek istediğinizden emin misiniz?')) return;
    try {
      await axios.delete(`${API}/programs/tasks/${taskId}`);
      setTasks(tasks.filter(t => t.id !== taskId));
    } catch (error) {
      console.error('Görev silinemedi:', error);
    }
  };

  const handleAddTask = async () => {
    if (!newTask.subject.trim() || !newTask.topic.trim()) {
      alert('Ders ve konu boş olamaz');
      return;
    }

    const profileId = localStorage.getItem('profileId');
    try {
      await axios.post(`${API}/programs/tasks`, {
        profile_id: profileId,
        ...newTask
      });
      const tasksRes = await axios.get(`${API}/programs/${profileId}`);
      setTasks(tasksRes.data);
      setShowAddTask(false);
      setNewTask({ subject: '', topic: '', duration_minutes: 30, day: 0 });
    } catch (error) {
      console.error('Görev eklenemedi:', error);
    }
  };

  const getDayName = (day) => {
    const days = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];
    return days[day] || 'Bilinmiyor';
  };

  const todayTasks = tasks.filter(t => t.day === new Date().getDay() - 1 || t.day === 0);
  const completedCount = todayTasks.filter(t => t.completed).length;
  const progressPercent = todayTasks.length > 0 ? Math.round((completedCount / todayTasks.length) * 100) : 0;

  const tasksByDay = tasks.reduce((acc, task) => {
    if (!acc[task.day]) acc[task.day] = [];
    acc[task.day].push(task);
    return acc;
  }, {});

  if (loading) {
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
        {/* Welcome Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-3xl md:text-4xl font-heading font-bold text-text-primary mb-2" data-testid="dashboard-welcome">
            Merhaba, {profile?.name}! 👋
          </h1>
          <p className="text-text-secondary">Hedefine bir adım daha yakınsın</p>
        </motion.div>

        {/* Bento Grid Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Today's Tasks - Large Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2 bg-white rounded-2xl border border-border/60 shadow-card p-6"
            data-testid="today-tasks-card"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <LayoutDashboard className="w-6 h-6 text-primary" />
                <h2 className="text-xl font-heading font-semibold text-text-primary">
                  Bugün Yapılacaklar
                </h2>
              </div>
              <Button
                onClick={() => setShowAddTask(!showAddTask)}
                size="sm"
                className="bg-primary/10 text-primary hover:bg-primary/20 rounded-full"
                data-testid="toggle-add-task-btn"
              >
                <Plus className="w-4 h-4 mr-1" />
                Ekle
              </Button>
            </div>

            {showAddTask && (
              <div className="bg-background-subtle rounded-xl p-4 mb-4" data-testid="add-task-form">
                <div className="grid grid-cols-2 gap-3 mb-3">
                  <Input
                    placeholder="Ders (ör: Matematik)"
                    value={newTask.subject}
                    onChange={(e) => setNewTask({ ...newTask, subject: e.target.value })}
                    data-testid="new-task-subject"
                  />
                  <Input
                    placeholder="Konu (ör: İntegral)"
                    value={newTask.topic}
                    onChange={(e) => setNewTask({ ...newTask, topic: e.target.value })}
                    data-testid="new-task-topic"
                  />
                  <Input
                    type="number"
                    placeholder="Dakika"
                    value={newTask.duration_minutes}
                    onChange={(e) => setNewTask({ ...newTask, duration_minutes: parseInt(e.target.value) })}
                    data-testid="new-task-duration"
                  />
                  <select
                    value={newTask.day}
                    onChange={(e) => setNewTask({ ...newTask, day: parseInt(e.target.value) })}
                    className="h-10 px-3 rounded-lg border border-border bg-white"
                    data-testid="new-task-day"
                  >
                    {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                      <option key={day} value={day}>{getDayName(day)}</option>
                    ))}
                  </select>
                </div>
                <Button
                  onClick={handleAddTask}
                  className="w-full bg-primary hover:bg-primary-hover text-white rounded-full"
                  data-testid="add-task-submit-btn"
                >
                  Görev Ekle
                </Button>
              </div>
            )}

            <div className="space-y-3" data-testid="today-tasks-list">
              {todayTasks.length === 0 ? (
                <p className="text-text-secondary text-center py-8">Bugün için görev yok</p>
              ) : (
                todayTasks.map((task) => (
                  <ProgramItem
                    key={task.id}
                    task={task}
                    onUpdate={handleUpdateTask}
                    onDelete={handleDeleteTask}
                  />
                ))
              )}
            </div>
          </motion.div>

          {/* Progress Card */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl border border-border/60 shadow-card p-6"
            data-testid="progress-card"
          >
            <h3 className="text-lg font-heading font-semibold text-text-primary mb-4">
              Bugünkü İlerleme
            </h3>
            <div className="flex items-center justify-center mb-4">
              <div className="relative w-32 h-32">
                <svg className="w-32 h-32 transform -rotate-90">
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#F4F1FA"
                    strokeWidth="12"
                    fill="none"
                  />
                  <circle
                    cx="64"
                    cy="64"
                    r="56"
                    stroke="#9966CC"
                    strokeWidth="12"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 56}`}
                    strokeDashoffset={`${2 * Math.PI * 56 * (1 - progressPercent / 100)}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-3xl font-bold text-primary" data-testid="progress-percent">{progressPercent}%</span>
                </div>
              </div>
            </div>
            <div className="text-center text-text-secondary">
              <span className="font-semibold text-text-primary">{completedCount}</span> / {todayTasks.length} görev tamamlandı
            </div>
          </motion.div>

          {/* Weekly Overview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-3 bg-white rounded-2xl border border-border/60 shadow-card p-6"
            data-testid="weekly-overview-card"
          >
            <div className="flex items-center gap-3 mb-6">
              <Calendar className="w-6 h-6 text-primary" />
              <h2 className="text-xl font-heading font-semibold text-text-primary">
                Haftalık Program
              </h2>
            </div>

            <div className="grid md:grid-cols-7 gap-4">
              {[0, 1, 2, 3, 4, 5, 6].map((day) => (
                <div key={day} className="bg-background-subtle rounded-xl p-4" data-testid={`day-column-${day}`}>
                  <h4 className="font-semibold text-text-primary mb-3 text-sm">{getDayName(day)}</h4>
                  <div className="space-y-2">
                    {(tasksByDay[day] || []).map((task) => (
                      <div
                        key={task.id}
                        className={`text-xs p-2 rounded-lg ${
                          task.completed
                            ? 'bg-primary/10 text-primary line-through'
                            : 'bg-white text-text-primary border border-border'
                        }`}
                        data-testid="weekly-task-item"
                      >
                        <div className="font-medium">{task.subject}</div>
                        <div className="text-text-secondary">{task.duration_minutes}dk</div>
                      </div>
                    ))}
                    {(!tasksByDay[day] || tasksByDay[day].length === 0) && (
                      <p className="text-xs text-text-secondary">Görev yok</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="mt-6 flex gap-4"
        >
          <Button
            onClick={() => navigate('/create-program')}
            variant="outline"
            className="rounded-full"
            data-testid="recreate-program-btn"
          >
            Programı Yeniden Oluştur
          </Button>
          <Button
            onClick={() => navigate('/rooms')}
            className="bg-secondary/10 text-primary hover:bg-secondary/20 rounded-full"
            data-testid="goto-rooms-btn"
          >
            Online Odalara Git
          </Button>
        </motion.div>
      </div>
    </div>
  );
};

export default Dashboard;