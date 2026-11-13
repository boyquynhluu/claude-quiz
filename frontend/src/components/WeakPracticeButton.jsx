import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { startAttempt } from '../api/quiz.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button } from './ui/index.jsx';
import { IconRetry } from './ui/icons.jsx';

/** Bắt đầu bài luyện tập gồm các câu có lần trả lời gần nhất bị sai. Ẩn khi không có câu nào. */
export default function WeakPracticeButton({ quizSetId, weakCount, section, className = '' }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [starting, setStarting] = useState(false);
  if (!weakCount) return null;

  const start = async () => {
    setStarting(true);
    try {
      const attempt = await startAttempt({
        quizSetId,
        mode: 'PRACTICE',
        weakOnly: true,
        section: section ?? null,
        shuffleQuestions: true,
        shuffleOptions: false,
      });
      navigate(`/attempts/${attempt.summary.id}`);
    } catch (err) {
      toast.error(err.message);
      setStarting(false);
    }
  };

  return (
    <Button
      variant="secondary"
      onClick={start}
      loading={starting}
      className={`text-amber-700 ring-amber-200 hover:bg-amber-50 ${className}`}
    >
      <IconRetry className="h-4 w-4" /> Ôn {weakCount} câu hay sai
    </Button>
  );
}
