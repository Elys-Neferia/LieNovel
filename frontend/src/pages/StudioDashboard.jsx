import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import axiosClient, { getImageUrl } from '../api/axiosClient';
import { useAuth } from '../context/AuthContext';
import ChapterEditor from '../components/ChapterEditor';

export default function StudioDashboard() {
  const { user, loading: authLoading } = useAuth();

  const [myNovels, setMyNovels] = useState([]);
  const [selectedNovel, setSelectedNovel] = useState(null);
  const [loading, setLoading] = useState(true);
  const [genres, setGenres] = useState([]);

  // State tạo / sửa Truyện
  const [showNovelForm, setShowNovelForm] = useState(false);
  const [editingNovelId, setEditingNovelId] = useState(null);
  const [novelForm, setNovelForm] = useState({
    title: '',
    cover_image: '',
    description: '',
    status: 'ongoing',
    genre_ids: [],
  });
  const [uploadingCover, setUploadingCover] = useState(false);

  // State tạo Tập mới
  const [volumeForm, setVolumeForm] = useState({ title: '', volume_number: 1 });

  // State soạn thảo Chương (null = đóng, { mode: 'create', volumeId } hoặc { mode: 'edit', chapter })
  const [editorState, setEditorState] = useState(null);
  const [savingChapter, setSavingChapter] = useState(false);

  // Tải danh sách truyện của tôi
  const fetchMyNovels = async (keepSelectedId = null) => {
    setLoading(true);
    try {
      const res = await axiosClient.get('/novels/my');
      setMyNovels(res.data);

      const targetId = keepSelectedId || res.data[0]?.id;
      if (targetId) {
        await fetchNovelDetail(targetId);
      } else {
        setSelectedNovel(null);
      }
    } catch (err) {
      console.error('Lỗi tải truyện của tôi:', err);
    } finally {
      setLoading(false);
    }
  };

  // Tải chi tiết Tập & Chương của truyện đang chọn
  const fetchNovelDetail = async (novelId) => {
    try {
      const res = await axiosClient.get(`/novels/${novelId}`);
      setSelectedNovel(res.data);
      const nextVolNum = (res.data.volumes?.length || 0) + 1;
      setVolumeForm({ title: '', volume_number: nextVolNum });
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchMyNovels();
    } else if (!authLoading) {
      setLoading(false);
    }
  }, [user, authLoading]);

  useEffect(() => {
  axiosClient.get('/genres').then((res) => setGenres(res.data)).catch(() => {});
}, []);

  const handleUploadCover = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingCover(true);
    const formData = new FormData();
    formData.append('image', file);

    try {
      const res = await axiosClient.post('/upload?type=cover', formData);
      setNovelForm((prev) => ({ ...prev, cover_image: res.data.path }));
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi upload ảnh bìa.');
    } finally {
      setUploadingCover(false);
    }
  };

  const openCreateNovel = () => {
    setEditingNovelId(null);
    setNovelForm({ title: '', cover_image: '', description: '', status: 'ongoing', genre_ids: [] });
    setShowNovelForm(true);
  };

  const openEditNovel = (novel) => {
    setEditingNovelId(novel.id);
    setNovelForm({
      title: novel.title,
      cover_image: novel.cover_image || '',
      description: novel.description || '',
      status: novel.status || 'ongoing',
      genre_ids: novel.genres ? novel.genres.map((g) => g.id) : [],
    });
    setShowNovelForm(true);
  };

  const toggleGenre = (genreId) => {
  setNovelForm((prev) => {
    const exists = prev.genre_ids.includes(genreId);
    return {
      ...prev,
      genre_ids: exists
        ? prev.genre_ids.filter((id) => id !== genreId)
        : [...prev.genre_ids, genreId],
    };
  });
};

  const handleSaveNovel = async (e) => {
    e.preventDefault();
    try {
      if (editingNovelId) {
        await axiosClient.put(`/novels/${editingNovelId}`, novelForm);
        setShowNovelForm(false);
        await fetchMyNovels(editingNovelId);
      } else {
        const res = await axiosClient.post('/novels', novelForm);
        setShowNovelForm(false);
        await fetchMyNovels(res.data.novelId);
      }
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu truyện.');
    }
  };

  const handleDeleteNovel = async (novelId) => {
    if (!window.confirm('Bạn chắc chắn muốn xóa toàn bộ truyện, tập và chương này?')) return;
    try {
      await axiosClient.delete(`/novels/${novelId}`);
      await fetchMyNovels();
    } catch (err) {
      alert('Lỗi khi xóa truyện.');
    }
  };

  const handleCreateVolume = async (e) => {
    e.preventDefault();
    if (!selectedNovel || !volumeForm.title.trim()) return;
    try {
      await axiosClient.post(`/novels/${selectedNovel.id}/volumes`, {
        title: volumeForm.title.trim(),
        volume_number: Number(volumeForm.volume_number),
      });
      await fetchNovelDetail(selectedNovel.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi tạo tập.');
    }
  };

  const openEditChapter = async (chapterId) => {
    try {
      const res = await axiosClient.get(`/chapters/${chapterId}`);
      setEditorState({ mode: 'edit', chapter: res.data });
    } catch (err) {
      alert('Không tải được nội dung chương.');
    }
  };

  const handleSaveChapter = async (payload) => {
    setSavingChapter(true);
    try {
      if (editorState.mode === 'create') {
        await axiosClient.post('/chapters', {
          volume_id: editorState.volumeId,
          ...payload,
        });
      } else {
        await axiosClient.put(`/chapters/${editorState.chapter.id}`, payload);
      }
      setEditorState(null);
      await fetchNovelDetail(selectedNovel.id);
    } catch (err) {
      alert(err.response?.data?.message || 'Lỗi khi lưu chương.');
    } finally {
      setSavingChapter(false);
    }
  };

  const handleDeleteChapter = async (chapterId) => {
    if (!window.confirm('Bạn muốn xóa chương này?')) return;
    try {
      await axiosClient.delete(`/chapters/${chapterId}`);
      await fetchNovelDetail(selectedNovel.id);
    } catch (err) {
      alert('Lỗi khi xóa chương.');
    }
  };

  if (authLoading || loading) {
    return (
      <div className="flex-grow flex items-center justify-center p-10 text-on-surface-variant">
        Đang tải Studio...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex-grow flex items-center justify-center p-6">
        <div className="glass-panel rounded-xl p-8 max-w-md text-center space-y-4">
          <h2 className="font-headline-sm text-headline-sm text-primary">
            Lumie Creator Studio
          </h2>
          <p className="text-on-surface-variant">
            Vui lòng đăng nhập để đăng tải Light Novel, tạo tập và viết chương mới.
          </p>
          <Link
            to="/auth?mode=login"
            className="inline-block bg-primary text-on-primary px-6 py-2.5 rounded-lg font-ui-medium"
          >
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="flex-grow w-full max-w-container-max mx-auto px-4 md:px-6 py-10 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-outline-variant/30 pb-4">
        <div>
          <h1 className="font-headline-lg-mobile md:text-headline-lg text-primary">
            Lumie Studio
          </h1>
          <p className="text-body-sm text-on-surface-variant">
            Quản lý các bộ Light Novel, Tập và Chương của bạn
          </p>
        </div>
        <button
          onClick={openCreateNovel}
          className="bg-primary text-on-primary px-5 py-2.5 rounded-lg font-ui-medium hover:bg-primary/90 transition-colors flex items-center gap-2 shadow-md"
        >
          <span className="material-symbols-outlined text-[20px]">add</span>
          Tạo truyện mới
        </button>
      </div>

      {/* Form Tạo / Sửa Truyện */}
      {showNovelForm && (
        <section className="glass-panel rounded-xl p-6 border border-primary/40 shadow-xl space-y-5">
          <div className="flex justify-between items-center">
            <h2 className="font-headline-sm text-[20px] text-primary">
              {editingNovelId ? 'Chỉnh sửa thông tin truyện' : 'Đăng bộ truyện mới'}
            </h2>
            <button
              onClick={() => setShowNovelForm(false)}
              className="text-on-surface-variant hover:text-on-surface"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>

          <form onSubmit={handleSaveNovel} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Upload ảnh bìa */}
            <div className="space-y-3">
              <label className="block text-ui-small text-on-surface-variant">Ảnh bìa truyện</label>
              <div className="aspect-[2/3] w-44 rounded-lg overflow-hidden bg-surface-container-low border border-outline-variant/40 flex items-center justify-center">
                {novelForm.cover_image ? (
                  <img
                    src={getImageUrl(novelForm.cover_image)}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-ui-small text-on-surface-variant">Chưa có bìa</span>
                )}
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadCover}
                className="block w-full text-ui-small text-on-surface-variant file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-secondary-container file:text-on-secondary-container hover:file:bg-primary hover:file:text-on-primary cursor-pointer"
              />
              {uploadingCover && (
                <p className="text-ui-small text-primary">Đang tải ảnh bìa lên...</p>
              )}
            </div>

            <div className="md:col-span-2 space-y-4">
              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">
                  Tên truyện *
                </label>
                <input
                  type="text"
                  required
                  value={novelForm.title}
                  onChange={(e) => setNovelForm({ ...novelForm, title: e.target.value })}
                  placeholder="Nhập tên bộ Light Novel..."
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">
                  Tình trạng
                </label>
                <select
                  value={novelForm.status}
                  onChange={(e) => setNovelForm({ ...novelForm, status: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                >
                  <option value="ongoing">Đang tiến hành (Ongoing)</option>
                  <option value="completed">Đã hoàn thành (Completed)</option>
                  <option value="hiatus">Tạm ngưng (Hiatus)</option>
                </select>
              </div>

              <div>
             <label className="block text-ui-small text-on-surface-variant mb-2">
               Thể loại (có thể chọn nhiều)
             </label>
             <div className="flex flex-wrap gap-2">
               {genres.map((g) => {
                 const active = novelForm.genre_ids.includes(g.id);
                 return (
                   <button
                     key={g.id}
                     type="button"
                     onClick={() => toggleGenre(g.id)}
                     className={`px-3 py-1 rounded-full text-[13px] border transition-colors ${
                       active
                         ? 'bg-primary text-on-primary border-primary font-medium'
                         : 'bg-surface-container-low text-on-surface-variant border-outline-variant hover:border-primary'
                     }`}
                   >
                     {g.name}
                   </button>
                 );
               })}
             </div>
           </div>

              <div>
                <label className="block text-ui-small text-on-surface-variant mb-1">
                  Tóm tắt nội dung
                </label>
                <textarea
                  rows={5}
                  value={novelForm.description}
                  onChange={(e) => setNovelForm({ ...novelForm, description: e.target.value })}
                  placeholder="Giới thiệu sơ lược cốt truyện..."
                  className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface focus:outline-none focus:border-primary"
                />
              </div>

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowNovelForm(false)}
                  className="px-4 py-2 rounded-lg border border-outline-variant text-on-surface-variant"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-6 py-2 rounded-lg bg-primary text-on-primary font-ui-medium hover:bg-primary/90"
                >
                  {editingNovelId ? 'Lưu thay đổi' : 'Tạo truyện'}
                </button>
              </div>
            </div>
          </form>
        </section>
      )}

      {/* Bố cục chính 2 cột: Danh sách truyện (trái) & Tập/Chương (phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Cột trái: Truyện của tôi */}
        <aside className="lg:col-span-4 space-y-3">
          <h2 className="font-headline-sm text-[18px] text-primary mb-3">
            Truyện của bạn ({myNovels.length})
          </h2>

          {myNovels.length === 0 ? (
            <div className="glass-panel rounded-xl p-6 text-center text-on-surface-variant">
              Bạn chưa đăng bộ truyện nào. Hãy bấm <strong>"Tạo truyện mới"</strong> ở góc trên!
            </div>
          ) : (
            myNovels.map((novel) => {
              const isSelected = selectedNovel?.id === novel.id;
              return (
                <div
                  key={novel.id}
                  onClick={() => {
                    setEditorState(null);
                    fetchNovelDetail(novel.id);
                  }}
                  className={`p-3 rounded-xl border cursor-pointer transition-all flex gap-3 items-center ${
                    isSelected
                      ? 'bg-surface-container-high border-primary shadow-md'
                      : 'bg-surface-container border-outline-variant/30 hover:border-primary/50'
                  }`}
                >
                  <img
                    src={getImageUrl(novel.cover_image)}
                    alt={novel.title}
                    className="w-12 h-16 object-cover rounded flex-shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <h3 className="font-ui-medium text-on-surface truncate">
                      {novel.title}
                    </h3>
                    <span className="text-[12px] text-on-surface-variant uppercase">
                      {novel.status}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </aside>

        {/* Cột phải: Quản lý chi tiết Tập & Chương hoặc Editor soạn chương */}
        <section className="lg:col-span-8">
          {!selectedNovel ? (
            <div className="glass-panel rounded-xl p-10 text-center text-on-surface-variant">
              Chọn một bộ truyện ở cột bên trái để quản lý Tập và Chương.
            </div>
          ) : editorState ? (
            <div className="glass-panel rounded-xl p-6 border border-outline-variant/40 space-y-4">
              <div className="flex items-center justify-between border-b border-outline-variant/30 pb-3">
                <h2 className="font-headline-sm text-[20px] text-primary">
                  {editorState.mode === 'create'
                    ? `Đăng chương mới — ${selectedNovel.title}`
                    : `Chỉnh sửa chương — ${editorState.chapter.title}`}
                </h2>
              </div>
              <ChapterEditor
                initialData={editorState.mode === 'edit' ? editorState.chapter : null}
                onSave={handleSaveChapter}
                onCancel={() => setEditorState(null)}
                saving={savingChapter}
              />
            </div>
          ) : (
            /* Quản lý Tập & Danh sách Chương */
            <div className="space-y-6">
              <div className="glass-panel rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-headline-sm text-[22px] text-primary">
                    {selectedNovel.title}
                  </h2>
                  <Link
                    to={`/novels/${selectedNovel.id}`}
                    className="text-ui-small text-secondary hover:underline"
                  >
                    Xem trang công khai →
                  </Link>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => openEditNovel(selectedNovel)}
                    className="px-3 py-1.5 rounded-lg border border-outline-variant text-ui-small hover:border-primary text-on-surface"
                  >
                    Sửa truyện
                  </button>
                  <button
                    onClick={() => handleDeleteNovel(selectedNovel.id)}
                    className="px-3 py-1.5 rounded-lg bg-error-container text-on-error-container text-ui-small hover:opacity-90"
                  >
                    Xóa truyện
                  </button>
                </div>
              </div>

              {/* Form thêm Tập mới */}
              <form
                onSubmit={handleCreateVolume}
                className="glass-panel rounded-xl p-4 flex flex-wrap sm:flex-nowrap items-end gap-3"
              >
                <div className="w-24">
                  <label className="block text-[12px] text-on-surface-variant mb-1">
                    Số tập
                  </label>
                  <input
                    type="number"
                    required
                    value={volumeForm.volume_number}
                    onChange={(e) =>
                      setVolumeForm({ ...volumeForm, volume_number: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface"
                  />
                </div>
                <div className="flex-1 min-w-[200px]">
                  <label className="block text-[12px] text-on-surface-variant mb-1">
                    Tên tập mới
                  </label>
                  <input
                    type="text"
                    required
                    value={volumeForm.title}
                    onChange={(e) =>
                      setVolumeForm({ ...volumeForm, title: e.target.value })
                    }
                    placeholder="vd: Tập 1: Học viện Ma pháp"
                    className="w-full px-3 py-2 rounded-lg bg-surface-container-low border border-outline-variant text-on-surface"
                  />
                </div>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-secondary-container text-on-secondary-container hover:bg-primary hover:text-on-primary transition-colors font-ui-small whitespace-nowrap"
                >
                  + Thêm tập
                </button>
              </form>

              {/* Danh sách các Tập & Chương */}
              <div className="space-y-4">
                {selectedNovel.volumes?.length === 0 ? (
                  <p className="text-on-surface-variant text-center py-6">
                    Chưa có tập nào. Hãy tạo Tập 1 ở khung phía trên để bắt đầu đăng chương!
                  </p>
                ) : (
                  selectedNovel.volumes.map((vol) => (
                    <div
                      key={vol.id}
                      className="bg-surface-container rounded-xl border border-outline-variant/30 overflow-hidden"
                    >
                      <div className="px-5 py-3.5 bg-surface-container-high/70 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded bg-primary/20 text-primary font-label-caps text-[12px]">
                            Tập {vol.volume_number}
                          </span>
                          <h3 className="font-ui-medium text-on-surface">{vol.title}</h3>
                        </div>
                        <button
                          onClick={() =>
                            setEditorState({ mode: 'create', volumeId: vol.id })
                          }
                          className="px-3 py-1.5 rounded-lg bg-primary text-on-primary text-ui-small font-medium hover:bg-primary/90 flex items-center gap-1"
                        >
                          <span className="material-symbols-outlined text-[16px]">
                            post_add
                          </span>
                          Đăng chương mới
                        </button>
                      </div>

                      <div className="divide-y divide-outline-variant/20">
                        {vol.chapters?.length === 0 ? (
                          <p className="px-5 py-4 text-body-sm text-on-surface-variant italic">
                            Chưa có chương nào trong tập này.
                          </p>
                        ) : (
                          vol.chapters.map((ch) => (
                            <div
                              key={ch.id}
                              className="px-5 py-3 flex items-center justify-between gap-4 hover:bg-surface-container-low"
                            >
                              <Link
                                to={`/chapters/${ch.id}`}
                                className="flex items-center gap-2 min-w-0 hover:text-primary"
                              >
                                <span className="text-secondary text-ui-small">
                                  Ch. {ch.chapter_number}
                                </span>
                                <span className="truncate">{ch.title}</span>
                              </Link>
                              <div className="flex items-center gap-3 flex-shrink-0 text-ui-small">
                                <button
                                  onClick={() => openEditChapter(ch.id)}
                                  className="text-primary hover:underline"
                                >
                                  Sửa
                                </button>
                                <button
                                  onClick={() => handleDeleteChapter(ch.id)}
                                  className="text-error hover:underline"
                                >
                                  Xóa
                                </button>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}