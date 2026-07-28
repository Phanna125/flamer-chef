import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import HomePage from './pages/HomePage';
import LandingPage from './pages/LandingPage';
import SearchResults from './pages/SearchResults';
import RecipeDetail from './pages/RecipeDetail';
import CookingMode from './pages/CookingMode';
import AdminPage from './pages/AdminPage';
import Footer from './components/Footer';
import { AuthProvider } from './context/AuthContext';
import { RecipesProvider } from './context/RecipesContext';

function AppContent() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  
  return (
    <div className={`app-container ${!isLandingPage ? 'anime-theme' : ''}`} style={{ minHeight: '100vh' }}>
      <Navbar isAnime={!isLandingPage} />
      <main className="main-content">
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/home" element={<HomePage />} />
          <Route path="/search" element={<SearchResults />} />
          <Route path="/recipe/:id" element={<RecipeDetail />} />
          <Route path="/cooking/:id" element={<CookingMode />} />
          <Route path="/admin" element={<AdminPage />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <RecipesProvider>
        <Router>
          <AppContent />
        </Router>
      </RecipesProvider>
    </AuthProvider>
  );
}

export default App;
