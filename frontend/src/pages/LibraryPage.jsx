import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import axiosClient, { getImageUrl, formatViews } from '../api/axiosClient';

export default function LibraryPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [novels, setNovels] = useState([]);
  const [genres, setGenres] = useState([]);
  const [loading, setLoading] = useState(true);

  const search = searchParams.get('search') || '';
  const selectedGenre = searchParams.get('genre') || '';
  const selectedStatus = searchParams.get('status') || '';
  const selectedSort = searchParams.get('sort') || 'latest';

  const [keyword, setKeyword] = useState(search);

  useEffect(() => {
    setKeyword(search);
  }, [search]);

  useEffect(() => {
    axiosClient
      .get('/genres')
      .then((res) => setGenres(res.data))
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    const fetchNovels = async () => {
      setLoading(true);
      try {
        const res = await axiosClient.get('/novels', {
          params: {
            search: search || undefined,
            genre: selectedGenre || undefined,
            status: selectedStatus || undefined,
            sort: selectedSort,
          },
        });
        setNovels(res.data);
      } catch (err) {
        console.error('Lỗi tải thư viện:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchNovels();
  }, [search, selectedGenre, selectedStatus, selectedSort]);

  const updateParam = (key, value) => {
    const next = new URLSearchParams(searchParams);
    if (value) {
      next.set(key, value);
    } else {
      next.delete(key);
    }
    setSearchParams(next);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    updateParam('search', keyword.trim());
  };

  const clearFilters = () => {
    setKeyword('');
    setSearchParams({});
  };

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="border-b border-outline-variant/30 pb-4 flex flex-wrap justify-between items-end gap-4">
        <div>
          <h1 className="font-headline-lg-mobile md:text-headline-lg text-primary">
            Thư viện Light Novel
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            Tìm kiếm và lọc truyện theo thể loại, tình trạng, độ phổ biến
          </p>
        </div>
        {(search || selectedGenre || selectedStatus || selectedSort !== 'latest') && (
          <button
            onClick={clearFilters}
            className="text-ui-small text-error hover:underline"
          >
            Xóa bộ lọc
          </button>
        )}
      </div>

      {/* Bộ lọc tìm kiếm */}
      <section className="glass-panel rounded-xl p-6 space-y-5 border border-outline-variant/30">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
          <form onSubmit={handleSearchSubmit} className="md:col-span-6 flex gap-2">
            <div className="relative flex-1">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline">
                search
              </span>
              <input
                type="text"
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
                placeholder="Nhập tên truyện cần tìm..."
                className="w-full pl-10 pr-4 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90"
            >
              Tìm
            </button>
          </form>

          <div className="md:col-span-3">
            <select
              value={selectedStatus}
              onChange={(e) => updateParam('status', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="">Tất cả tình trạng</option>
              <option value="ongoing">Đang tiến hành</option>
              <option value="completed">Hoàn thành</option>
              <option value="hiatus">Tạm ngưng</option>
            </select>
          </div>

          <div className="md:col-span-3">
            <select
              value={selectedSort}
              onChange={(e) => updateParam('sort', e.target.value)}
              className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
            >
              <option value="latest">Mới cập nhật</option>
              <option value="views">Xem nhiều nhất</option>
              <option value="newest">Mới đăng gần đây</option>
            </select>
          </div>
        </div>

        {/* Bộ lọc Thể loại (Tags) */}
        <div className="space-y-2">
          <span className="text-ui-small text-on-surface-variant font-medium block">
            Thể loại:
          </span>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => updateParam('genre', '')}
              className={`px-3 py-1 rounded-full text-[13px] border transition-colors ${
                !selectedGenre
                  ? 'bg-primary text-on-primary border-primary font-medium'
                  : 'bg-surface-container text-on-surface border-outline-variant/40 hover:border-primary'
              }`}
            >
              Tất cả
            </button>
            {genres.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => updateParam('genre', g.slug)}
                className={`px-3 py-1 rounded-full text-[13px] border transition-colors ${
                  selectedGenre === g.slug
                    ? 'bg-primary text-on-primary border-primary font-medium'
                    : 'bg-surface-container text-on-surface border-outline-variant/40 hover:border-primary'
                }`}
              >
                {g.name} ({g.novel_count})
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Kết quả */}
      <section>
        <p className="text-ui-small text-on-surface-variant mb-4">
          Tìm thấy <strong className="text-primary">{novels.length}</strong> bộ truyện phù hợp
        </p>

        {loading ? (
          <p className="text-on-surface-variant">Đang tải kết quả...</p>
        ) : novels.length === 0 ? (
          <div className="glass-panel rounded-xl p-12 text-center text-on-surface-variant">
            Không tìm thấy bộ truyện nào khớp với bộ lọc hiện tại.
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-6">
            {novels.map((novel) => (
              <Link
                key={novel.id}
                to={`/novels/${novel.id}`}
                className="group bg-surface-container rounded-lg border border-outline-variant/20 overflow-hidden book-card-hover transition-all duration-300 shadow-md hover:border-primary/50"
              >
                <div className="relative aspect-[2/3] overflow-hidden bg-surface-container-low">
                  <img
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                    alt={novel.title}
                    src={getImageUrl(novel.cover_image)}
                  />
                  <div className="absolute top-2 left-2 bg-secondary-container/90 text-on-secondary-container px-2 py-0.5 rounded font-label-caps text-[10px] uppercase">
                    {novel.status}
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/70 text-on-surface px-2 py-0.5 rounded-full text-[11px] flex items-center gap-1">
                    <span className="material-symbols-outlined text-[13px] text-tertiary">visibility</span>
                    {formatViews(novel.views)}
                  </div>
                </div>
                <div className="p-3 space-y-1.5">
                  <h3 className="font-ui-medium text-ui-medium text-on-surface line-clamp-2 group-hover:text-primary transition-colors">
                    {novel.title}
                  </h3>
                  {novel.genres?.length > 0 && (
                    <div className="flex flex-wrap gap-1">
                      {novel.genres.slice(0, 2).map((g) => (
                        <span
                          key={g.id}
                          className="px-1.5 py-0.5 rounded bg-surface-container-high text-[10px] text-secondary"
                        >
                          {g.name}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}