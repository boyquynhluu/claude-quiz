import { useRef, useState } from 'react';
import { exportBackup, importBackup } from '../api/store.js';
import { useToast } from '../context/ToastContext.jsx';
import { Button, Modal } from './ui/index.jsx';
import { IconRetry } from './ui/icons.jsx';

/**
 * Lịch sử chỉ nằm trong trình duyệt này. Sao lưu ra file JSON để chuyển sang trình duyệt/máy khác
 * hoặc giữ lại trước khi xoá dữ liệu trang web.
 */
export default function BackupButton() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState(null);
  const fileRef = useRef(null);

  const download = () => {
    const blob = new Blob([exportBackup()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `claude-quiz-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Đã tải file sao lưu');
  };

  const restore = async (file) => {
    if (!file) return;
    setError(null);
    try {
      const count = importBackup(await file.text());
      toast.success(`Đã khôi phục ${count} lượt làm bài`);
      // Tải lại để mọi trang đọc dữ liệu mới
      window.location.assign('/history');
    } catch (err) {
      setError(err.message);
    } finally {
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <IconRetry className="h-4 w-4" /> Sao lưu / khôi phục
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Sao lưu lịch sử làm bài"
        description="Lịch sử chỉ lưu trong trình duyệt này. Tải file sao lưu để chuyển sang máy khác hoặc giữ lại trước khi xoá dữ liệu trình duyệt."
        footer={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Đóng
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Sao lưu</p>
            <Button onClick={download} data-autofocus>
              Tải file sao lưu (.json)
            </Button>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Khôi phục từ file</p>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              onChange={(e) => restore(e.target.files?.[0])}
              aria-label="Chọn file sao lưu"
              className="block w-full cursor-pointer text-sm text-slate-600 file:mr-3 file:cursor-pointer file:rounded-lg file:border-0 file:bg-slate-100 file:px-3 file:py-2 file:text-sm file:font-semibold file:text-slate-700 hover:file:bg-slate-200"
            />
            {error && <p className="text-xs text-rose-600">{error}</p>}
            <p className="text-xs text-amber-700">Khôi phục sẽ thay toàn bộ lịch sử hiện có trên trình duyệt này.</p>
          </div>
        </div>
      </Modal>
    </>
  );
}
