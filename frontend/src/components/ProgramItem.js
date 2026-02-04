import { useState } from 'react';
import { Pencil, Trash2, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const ProgramItem = ({ task, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    subject: task.subject,
    topic: task.topic,
    duration_minutes: task.duration_minutes
  });

  const handleSave = async () => {
    await onUpdate(task.id, editData);
    setIsEditing(false);
  };

  const handleToggleComplete = async () => {
    await onUpdate(task.id, { completed: !task.completed });
  };

  return (
    <div className="bg-white border border-border/60 rounded-xl p-4 hover:border-primary/20 transition-colors" data-testid="program-item">
      <div className="flex items-center gap-3">
        <button
          onClick={handleToggleComplete}
          className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-all ${
            task.completed
              ? 'bg-primary border-primary'
              : 'border-border hover:border-primary'
          }`}
          data-testid="task-checkbox"
        >
          {task.completed && <Check className="w-4 h-4 text-white" />}
        </button>

        {isEditing ? (
          <div className="flex-1 grid grid-cols-3 gap-2">
            <Input
              value={editData.subject}
              onChange={(e) => setEditData({ ...editData, subject: e.target.value })}
              placeholder="Ders"
              data-testid="edit-subject-input"
            />
            <Input
              value={editData.topic}
              onChange={(e) => setEditData({ ...editData, topic: e.target.value })}
              placeholder="Konu"
              data-testid="edit-topic-input"
            />
            <Input
              type="number"
              value={editData.duration_minutes}
              onChange={(e) => setEditData({ ...editData, duration_minutes: parseInt(e.target.value) })}
              placeholder="Dakika"
              data-testid="edit-duration-input"
            />
          </div>
        ) : (
          <div className="flex-1">
            <div className={`font-medium ${task.completed ? 'line-through text-muted-foreground' : 'text-text-primary'}`}>
              {task.subject} - {task.topic}
            </div>
            <div className="text-sm text-text-secondary">{task.duration_minutes} dakika</div>
          </div>
        )}

        <div className="flex gap-1">
          {isEditing ? (
            <>
              <Button variant="ghost" size="icon" onClick={handleSave} data-testid="save-task-btn">
                <Check className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setIsEditing(false)} data-testid="cancel-edit-btn">
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="icon" onClick={() => setIsEditing(true)} data-testid="edit-task-btn">
                <Pencil className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => onDelete(task.id)} data-testid="delete-task-btn">
                <Trash2 className="w-4 h-4" />
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProgramItem;