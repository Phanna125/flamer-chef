import { Component } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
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

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('App UI Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', padding: '24px', textAlign: 'center', background: '#fff' }}>
          <img src={cuteBurger} alt="Error" style={{ width: '120px', marginBottom: '16px' }} />
          <h1 style={{ fontFamily: 'var(--cartoon-font, sans-serif)', fontWeight: '900', color: '#e63946' }}>Oops! Something went wrong</h1>
          <p style={{ margin: '12px 0 24px 0', color: '#457b9d', maxWidth: '480px' }}>
            {this.state.error?.message || 'An unexpected display error occurred.'}
          </p>
          <button
            onClick={() => window.location.reload()}
            style={{ padding: '12px 24px', background: '#ffb703', color: '#000', border: '3px solid #000', borderRadius: '12px', fontWeight: '800', cursor: 'pointer' }}
          >
            Reload Page 🔄
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}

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
            <Route path="/scan" element={<Navigate to="/home?scan=1" replace />} />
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
    <ErrorBoundary>
      <AuthProvider>
        <RecipesProvider>
          <Router>
            <AppContent />
          </Router>
        </RecipesProvider>
      </AuthProvider>
    </ErrorBoundary>
  );
}

export default App;

