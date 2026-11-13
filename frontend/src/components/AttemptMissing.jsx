import { Link } from 'react-router-dom';
import { Button, EmptyState, ErrorState } from './ui/index.jsx';
import { IconHistory } from './ui/icons.jsx';

/**
 * Lỗi khi tải một lượt làm bài. 404 là trường hợp thường gặp (link cũ, link của người khác,
 * đã xoá dữ liệu trình duyệt) nên hiện hướng dẫn thay cho nút "Thử lại" vô ích.
 */
export default function AttemptMissing({ error, onRetry }) {
  if (error?.status !== 404) return <ErrorState error={error} onRetry={onRetry} />;
  return (
    <EmptyState
      icon={<IconHistory className="h-7 w-7" />}
      title="Không tìm thấy lượt làm bài"
      description="Lượt này không tồn tại hoặc được tạo trên trình duyệt khác. Lịch sử làm bài chỉ lưu theo từng trình duyệt."
      action={
        <div className="mt-1 flex flex-wrap justify-center gap-2">
          <Link to="/">
            <Button>Chọn bộ đề</Button>
          </Link>
          <Link to="/history">
            <Button variant="secondary">Xem lịch sử của bạn</Button>
          </Link>
        </div>
      }
    />
  );
}
