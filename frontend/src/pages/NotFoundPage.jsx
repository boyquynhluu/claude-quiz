import { Link } from 'react-router-dom';
import { Button, EmptyState } from '../components/ui/index.jsx';
import { IconAlert } from '../components/ui/icons.jsx';

export default function NotFoundPage() {
  return (
    <EmptyState
      icon={<IconAlert className="h-7 w-7" />}
      title="Không tìm thấy trang"
      description="Đường dẫn không tồn tại hoặc đã bị thay đổi."
      action={
        <Link to="/">
          <Button className="mt-1">Về trang chủ</Button>
        </Link>
      }
    />
  );
}
