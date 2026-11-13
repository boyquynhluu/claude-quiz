import { useState } from 'react';
import { reportQuestion } from '../api/quiz.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button, Modal, Segmented } from './ui/index.jsx';
import { IconAlert, IconCheck } from './ui/icons.jsx';

const REASONS = [
  { value: 'WRONG_ANSWER', label: 'Đáp án sai' },
  { value: 'UNCLEAR', label: 'Đề không rõ' },
  { value: 'TYPO', label: 'Lỗi chính tả' },
  { value: 'OTHER', label: 'Khác' },
];
const NOTE_MAX = 1000;

/** Nút "Báo lỗi" cho một câu hỏi, mở hộp thoại chọn loại lỗi và ghi chú. Mỗi người báo một câu một lần. */
export default function ReportButton({ questionId, position }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [reason, setReason] = useState('WRONG_ANSWER');
  const [note, setNote] = useState('');
  const [noteError, setNoteError] = useState(null);
  const [sending, setSending] = useState(false);

  const send = async () => {
    setSending(true);
    setNoteError(null);
    try {
      await reportQuestion(questionId, { reason, note: note.trim() || null });
      setReported(true);
      setOpen(false);
      toast.success('Đã gửi báo lỗi, cảm ơn bạn!');
    } catch (err) {
      if (err.status === 409) {
        setReported(true);
        setOpen(false);
        toast.info(err.message);
      } else {
        setNoteError(err.fieldErrors?.note ?? null);
        toast.error(err.message);
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={reported}
        title={reported ? 'Bạn đã báo lỗi câu này' : 'Báo câu hỏi có vấn đề'}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 transition ring-inset hover:bg-rose-50 hover:text-rose-700 hover:ring-rose-200 disabled:cursor-default disabled:bg-slate-50 disabled:text-slate-400 disabled:hover:ring-slate-200"
      >
        {reported ? <IconCheck className="h-4 w-4" /> : <IconAlert className="h-4 w-4" />}
        <span className="hidden sm:inline">{reported ? 'Đã báo lỗi' : 'Báo lỗi'}</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Báo lỗi câu ${position ?? ''}`.trim()}
        description="Phản hồi giúp sửa lại bộ câu hỏi. Nội dung báo lỗi không hiển thị cho người khác."
        icon={
          <span className="grid h-11 w-11 place-items-center rounded-2xl bg-rose-50 text-rose-600">
            <IconAlert className="h-5 w-5" />
          </span>
        }
        footer={
          <>
            <Button variant="secondary" onClick={() => setOpen(false)}>
              Huỷ
            </Button>
            <Button onClick={send} loading={sending}>
              Gửi báo lỗi
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <p className="mb-2 text-xs font-bold tracking-wide text-slate-500 uppercase">Loại lỗi</p>
            <Segmented name="Loại lỗi" options={REASONS} value={reason} onChange={setReason} />
          </div>
          <label className="block">
            <span className="mb-2 flex justify-between text-xs font-bold tracking-wide text-slate-500 uppercase">
              Ghi chú (không bắt buộc)
              <span className="font-medium normal-case tabular-nums">
                {note.length}/{NOTE_MAX}
              </span>
            </span>
            <textarea
              data-autofocus
              value={note}
              maxLength={NOTE_MAX}
              onChange={(e) => setNote(e.target.value)}
              rows={4}
              placeholder="Ví dụ: theo tài liệu chính thức, đáp án đúng phải là B vì..."
              className={`w-full resize-y rounded-xl border bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:ring-4 focus:outline-none ${
                noteError
                  ? 'border-rose-400 focus:ring-rose-500/10'
                  : 'border-slate-200 focus:border-brand-400 focus:ring-brand-500/10'
              }`}
            />
            {noteError && <span className="mt-1 block text-xs text-rose-600">{noteError}</span>}
          </label>
        </div>
      </Modal>
    </>
  );
}
