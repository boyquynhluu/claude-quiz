import { useState } from 'react';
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
/** Không có server: báo lỗi được gửi thành GitHub issue (người báo cần tài khoản GitHub). */
const ISSUE_URL = 'https://github.com/boyquynhluu/claude-quiz/issues/new';

function issueLink(questionId, reason, note) {
  const setId = Math.floor(questionId / 100000);
  const questionNo = questionId % 100000;
  const reasonLabel = REASONS.find((r) => r.value === reason)?.label ?? reason;
  const body = [
    `- Bộ đề: ${setId}`,
    `- Câu số: ${questionNo} (id ${questionId})`,
    `- Loại lỗi: ${reasonLabel}`,
    '',
    note || '_(không có ghi chú)_',
  ].join('\n');
  const params = new URLSearchParams({ title: `[Báo lỗi] Bộ ${setId} câu ${questionNo}: ${reasonLabel}`, body });
  return `${ISSUE_URL}?${params}`;
}

/** Nút "Báo lỗi" cho một câu hỏi, mở hộp thoại chọn loại lỗi và ghi chú. Mở GitHub issue điền sẵn nội dung. */
export default function ReportButton({ questionId, position }) {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [reported, setReported] = useState(false);
  const [reason, setReason] = useState('WRONG_ANSWER');
  const [note, setNote] = useState('');

  const send = () => {
    // Không truyền "noopener" vì khi đó window.open luôn trả null, không biết popup có bị chặn không;
    // thay vào đó tự cắt opener để trang GitHub không điều khiển ngược được tab này.
    const tab = window.open(issueLink(questionId, reason, note.trim()), '_blank');
    if (!tab) {
      toast.error('Trình duyệt đã chặn cửa sổ mới. Hãy cho phép cửa sổ bật lên rồi thử lại.');
      return;
    }
    tab.opener = null;
    setReported(true);
    setOpen(false);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        disabled={reported}
        title={reported ? 'Đã mở trang báo lỗi cho câu này' : 'Báo câu hỏi có vấn đề'}
        className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg px-2.5 text-xs font-semibold text-slate-500 ring-1 ring-slate-200 transition ring-inset hover:bg-rose-50 hover:text-rose-700 hover:ring-rose-200 disabled:cursor-default disabled:bg-slate-50 disabled:text-slate-400 disabled:hover:ring-slate-200"
      >
        {reported ? <IconCheck className="h-4 w-4" /> : <IconAlert className="h-4 w-4" />}
        <span className="hidden sm:inline">{reported ? 'Đã báo lỗi' : 'Báo lỗi'}</span>
      </button>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={`Báo lỗi câu ${position ?? ''}`.trim()}
        description="Sẽ mở GitHub ở tab mới với nội dung điền sẵn; bấm Submit ở đó để gửi (cần tài khoản GitHub). Issue hiển thị công khai."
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
            <Button onClick={send}>
              Mở GitHub để gửi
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
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-sm focus:border-brand-400 focus:ring-4 focus:ring-brand-500/10 focus:outline-none"
            />
          </label>
        </div>
      </Modal>
    </>
  );
}
