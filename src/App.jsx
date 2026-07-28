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
import { useRecipes } from './hooks/useRecipes';
import cuteBurger from './assets/cute-burger.png';

function AppContent() {
  const location = useLocation();
  const isLandingPage = location.pathname === '/';
  const { loading, error } = useRecipes();
  
  return (
    <div className="app-container anime-theme" style={{ minHeight: '100vh', position: 'relative' }}>
      <Navbar isAnime={true} />
      
      {error && !isLandingPage && (
        <div style={{ padding: '16px', background: 'var(--cartoon-secondary)', borderBottom: '4px solid #000', textAlign: 'center', fontWeight: '900', color: '#000', zIndex: 1000, position: 'relative', textTransform: 'uppercase' }}>
           {error.message}
        </div>
      )}

      {loading && !isLandingPage ? (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh', gap: '24px' }}>
          <img src={cuteBurger} alt="Loading..." style={{ width: '150px', animation: 'bounce 1s infinite, wiggle 2s infinite', filter: 'drop-shadow(8px 8px 0px #000)' }} />
          <h2 style={{ fontFamily: 'var(--cartoon-font)', fontWeight: '900', color: '#000', textShadow: '2px 2px 0 #fff' }}>COOKING UP RECIPES...</h2>
        </div>
      ) : (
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
      )}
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
