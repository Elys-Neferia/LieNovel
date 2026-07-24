import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import HomePage from './pages/HomePage';
import LoginRegister from './pages/LoginRegister';
import NovelDetail from './pages/NovelDetail';
import ReadChapter from './pages/ReadChapter';
import StudioDashboard from './pages/StudioDashboard';
import LibraryPage from './pages/LibraryPage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/library" element={<LibraryPage />} />
          <Route path="/auth" element={<LoginRegister />} />
          <Route path="/novels/:id" element={<NovelDetail />} />
          <Route path="/chapters/:id" element={<ReadChapter />} />
          <Route path="/studio" element={<StudioDashboard />} />
        </Routes>
        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}