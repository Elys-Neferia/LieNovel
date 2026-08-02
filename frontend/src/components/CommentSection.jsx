import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient, { getImageUrl } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';

export default function CommentSection({ novelId, chapterId = null, theme = 'dark' }) {
  const { user } = useAuth();
  const [comments, setComments] = useState([]);
  const [content, setContent] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get('/comments', {
          params: chapterId ? { chapterId } : { novelId },
        });
        setComments(res.data);
      } catch (err) {
        console.error('Lỗi tải bình luận:', err);
      } finally {
        setLoading(false);
      }
    };
    if (novelId || chapterId) {
      fetchComments();
    }
  }, [novelId, chapterId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!content.trim()) return;

    setSubmitting(true);
    try {
      const res = await axiosClient.post('/comments', {
        novel_id: novelId,
        chapter_id: chapterId,
        content: content.trim(),
      });
      setComments((prev) => [res.data, ...prev]);
      setContent('');
    } catch (err) {
      alert(err.response?.data?.message || 'Không thể gửi bình luận.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId) => {
    if (!window.confirm('Bạn muốn xóa bình luận này?')) return;
    try {
      await axiosClient.delete(`/comments/${commentId}`);
      setComments((prev) => prev.filter((c) => c.id !== commentId));
    } catch (err) {
      alert('Không thể xóa bình luận.');
    }
  };

  const cardStyle =
    theme === 'sepia'
      ? 'bg-[#eae0c8] border-[#c8b99b] text-[#3b2e1e]'
      : theme === 'light'
      ? 'bg-[#f9fafb] border-[#e5e7eb] text-[#1f2937]'
      : 'bg-[#1f1f27]/80 border-[#464554]/40 text-[#e4e1ed]';

  const inputStyle =
    theme === 'sepia'
      ? 'bg-[#f4ecd8] border-[#c8b99b] text-[#3b2e1e]'
      : theme === 'light'
      ? 'bg-white border-[#d1d5db] text-[#1f2937]'
      : 'bg-[#1b1b23] border-[#464554] text-[#e4e1ed]';

  return (
    <section className={`rounded-xl border p-6 space-y-6 ${cardStyle}`}>
      <h2 className="font-headline-sm text-[20px] font-semibold flex items-center gap-2">
        <span className="material-symbols-outlined text-primary">forum</span>
        Bình luận ({comments.length})
      </h2>

      {user ? (
        <form onSubmit={handleSubmit} className="space-y-3">
          <textarea
            rows={3}
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Viết cảm nghĩ của bạn về chương này..."
            className={`w-full p-3 rounded-lg border focus:outline-none focus:border-primary resize-y ${inputStyle}`}
          />
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={submitting || !content.trim()}
              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-ui-small font-medium hover:bg-primary/90 disabled:opacity-50"
            >
              {submitting ? 'Đang gửi...' : 'Gửi bình luận'}
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 rounded-lg border border-outline-variant/40 text-center text-ui-small">
          <Link to="/auth?mode=login" className="text-primary font-medium hover:underline">
            Đăng nhập
          </Link>{' '}
          để tham gia bình luận cùng mọi người!
        </div>
      )}

      {loading ? (
        <p className="text-ui-small opacity-70">Đang tải bình luận...</p>
      ) : comments.length === 0 ? (
        <p className="text-ui-small opacity-70 text-center py-4">
          Chưa có bình luận nào. Hãy là người đầu tiên!
        </p>
      ) : (
        <div className="space-y-4">
          {comments.map((c) => {
            const authorLabel = c.display_name || c.username;
            const initial = authorLabel.charAt(0).toUpperCase();
            return (
              <div
                key={c.id}
                className="p-4 rounded-lg border border-outline-variant/25 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <Link
                      to={`/users/${c.user_id}`}
                      className="w-8 h-8 rounded-full bg-primary text-on-primary flex items-center justify-center font-bold text-ui-small overflow-hidden flex-shrink-0"
                    >
                      {c.avatar_url ? (
                        <img
                          src={getImageUrl(c.avatar_url)}
                          alt={authorLabel}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        initial
                      )}
                    </Link>
                    <Link
                      to={`/users/${c.user_id}`}
                      className="font-ui-medium font-semibold hover:text-primary hover:underline"
                    >
                      {authorLabel}
                    </Link>
                    {!chapterId && c.chapter_id && (
                      <Link
                        to={`/chapters/${c.chapter_id}`}
                        className="px-2 py-0.5 rounded bg-secondary-container text-on-secondary-container text-[11px] hover:opacity-85"
                      >
                        Tại Chương {c.chapter_number}
                      </Link>
                    )}
                    <span className="text-[12px] opacity-60">
                      {new Date(c.created_at).toLocaleString('vi-VN')}
                    </span>
                  </div>

                  {user && (user.id === c.user_id || user.role === 'admin') && (
                    <button
                      type="button"
                      onClick={() => handleDelete(c.id)}
                      className="text-[12px] text-error hover:underline"
                    >
                      Xóa
                    </button>
                  )}
                </div>

                <p className="text-body-sm whitespace-pre-line leading-relaxed pl-10">
                  {c.content}
                </p>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}