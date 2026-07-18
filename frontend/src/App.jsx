import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginRegister from './pages/LoginRegister';
import NovelDetail from './pages/NovelDetail';
import ReadChapter from './pages/ReadChapter';

const ComingSoon = ({ title }) => (
  <div className="flex-grow flex items-center justify-center text-on-surface-variant p-10">
    <div className="glass-panel p-8 rounded-xl text-center">
      <h2 className="text-headline-sm text-primary mb-2">{title}</h2>
      <p>Tính năng này sẽ được làm ở bước tiếp theo!</p>
    </div>
  </div>
);

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/auth" element={<LoginRegister />} />
          <Route path="/novels/:id" element={<NovelDetail />} />
          <Route path="/chapters/:id" element={<ReadChapter />} />
          <Route path="/studio" element={<ComingSoon title="Studio Đăng truyện" />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}