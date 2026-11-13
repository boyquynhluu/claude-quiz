import { useRef, useState } from 'react';
import { useToast } from '../context/ToastContext.jsx';
import { getClientId, isValidClientId, setClientId } from '../utils/clientId.js';
import { Button, Modal } from './ui/index.jsx';
import { IconRetry } from './ui/icons.jsx';

/**
 * Mã khôi phục = định danh ẩn danh của trình duyệt. Chép mã sang trình duyệt/máy khác rồi nhập lại
 * để xem tiếp lịch sử. Ai có mã cũng xem được lịch sử đó, nên chỉ chia sẻ với chính mình.
 */
export default function RecoveryCodeButton() {
  const toast = useToast();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [inputError, setInputError] = useState(null);
  const codeRef = useRef(null);
  const current = getClientId();

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(current);
      toast.success('Đã chép mã khôi phục');
    } catch {
      // Clipboard API cần HTTPS/localhost: chọn sẵn mã để người dùng tự chép
      codeRef.current?.select();
      toast.info('Không chép tự động được, mã đã được chọn sẵn để bạn tự chép (Ctrl+C)');
    }
  };

  const apply = () => {
    const value = input.trim().toLowerCase();
    if (!isValidClientId(value)) {
      setInputError('Mã không đúng định dạng (36 ký tự dạng xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx)');
      return;
    }
    if (value === current) {
      setInputError('Đây đang là mã của trình duyệt này');
      return;
    }
    setClientId(value);
    // Tải lại toàn trang để mọi dữ liệu được lấy theo mã mới
    window.location.assign('/history');
  };

  return (
    <>
      <Button variant="secondary" size="sm" onClick={() => setOpen(true)}>
        <IconRetry className="h-4 w-4" /> Mã khôi phục
      </Button>
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Mã khôi phục lịch sử"
        description="Lịch sử làm bài gắn với mã này. Chép mã sang trình duyệt hoặc máy khác rồi nhập vào đó để xem tiếp lịch sử."
        footer={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Đóng
          </Button>
        }
      >
        <div className="space-y-5">
          <div className="space-y-2">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Mã của trình duyệt này</p>
            <div className="flex gap-2">
              <input
                ref={codeRef}
                readOnly
                value={current}
                onFocus={(e) => e.target.select()}
                aria-label="Mã khôi phục hiện tại"
                className="h-10 min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 font-mono text-xs text-slate-700"
              />
              <Button onClick={copy} data-autofocus>
                Chép
              </Button>
            </div>
            <p className="text-xs text-amber-700">Ai có mã này đều xem và làm tiếp được bài của bạn. Đừng chia sẻ cho người khác.</p>
          </div>

          <div className="space-y-2 border-t border-slate-100 pt-5">
            <p className="text-xs font-bold tracking-wide text-slate-500 uppercase">Dùng mã từ trình duyệt khác</p>
            <div className="flex gap-2">
              <input
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  setInputError(null);
                }}
                onKeyDown={(e) => e.key === 'Enter' && apply()}
                placeholder="Dán mã khôi phục"
                aria-invalid={Boolean(inputError)}
                aria-label="Mã khôi phục mới"
                className={`h-10 min-w-0 flex-1 rounded-xl border bg-white px-3 font-mono text-xs text-slate-800 shadow-sm focus:ring-4 focus:outline-none ${
                  inputError ? 'border-rose-400 focus:ring-rose-500/10' : 'border-slate-200 focus:border-brand-400 focus:ring-brand-500/10'
                }`}
              />
              <Button variant="secondary" onClick={apply} disabled={!input.trim()}>
                Dùng mã
              </Button>
            </div>
            {inputError && <p className="text-xs text-rose-600">{inputError}</p>}
            <p className="text-xs text-slate-500">
              Sau khi đổi, trình duyệt này sẽ hiện lịch sử của mã mới. Hãy lưu lại mã hiện tại nếu muốn quay về.
            </p>
          </div>
        </div>
      </Modal>
    </>
  );
}
