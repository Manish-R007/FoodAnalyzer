import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import UploadForm from "../components/UploadForm";
import ResultCard from "../components/ResultCard";
import { useState } from "react";

const Home = () => {
  const { user, logout } = useContext(AuthContext);
  const [result, setResult] = useState(null);

  if (!user) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        padding: '24px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Animated background elements */}
        <div style={{
          position: 'absolute',
          top: '-10%',
          right: '-10%',
          width: '300px',
          height: '300px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, rgba(255,255,255,0) 70%)',
          animation: 'float 6s ease-in-out infinite'
        }}></div>
        <div style={{
          position: 'absolute',
          bottom: '-5%',
          left: '-5%',
          width: '200px',
          height: '200px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0) 70%)',
          animation: 'float 8s ease-in-out infinite'
        }}></div>

        <div style={{
          textAlign: 'center',
          maxWidth: '480px',
          margin: '0 auto',
          background: 'rgba(255, 255, 255, 0.95)',
          backdropFilter: 'blur(20px)',
          padding: '48px 32px',
          borderRadius: '24px',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.15)',
          border: '1px solid rgba(255, 255, 255, 0.2)',
          position: 'relative',
          zIndex: 1
        }}>
          <div style={{ marginBottom: '32px' }}>
            <div style={{
              width: '100px',
              height: '100px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '20px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 20px',
              boxShadow: '0 15px 35px rgba(102, 126, 234, 0.3)',
              transform: 'rotate(5deg)'
            }}>
              <span style={{ fontSize: '48px', color: 'white', transform: 'rotate(-5deg)' }}>🍱</span>
            </div>
            <h1 style={{
              fontSize: '42px',
              fontWeight: '800',
              marginBottom: '16px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
              letterSpacing: '-0.5px'
            }}>
              FoodSense AI
            </h1>
            <div style={{
              width: '60px',
              height: '4px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              margin: '0 auto',
              borderRadius: '2px'
            }}></div>
          </div>
          <p style={{
            color: '#6b7280',
            marginBottom: '40px',
            fontSize: '18px',
            lineHeight: '1.7',
            fontWeight: '500'
          }}>
            Analyze your food's quality, nutrition, and get smart suggestions with AI-powered insights
          </p>
          <a
            href="/login"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              fontWeight: '700',
              padding: '16px 40px',
              borderRadius: '16px',
              textDecoration: 'none',
              boxShadow: '0 15px 35px rgba(102, 126, 234, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              fontSize: '16px',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-3px)';
              e.target.style.boxShadow = '0 20px 40px rgba(102, 126, 234, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 15px 35px rgba(102, 126, 234, 0.3)';
            }}
          >
            <span style={{ fontSize: '20px' }}>🔐</span>
            Get Started - Login
            <div style={{
              position: 'absolute',
              top: '-50%',
              left: '-50%',
              width: '200%',
              height: '200%',
              background: 'linear-gradient(45deg, transparent, rgba(255,255,255,0.1), transparent)',
              transform: 'rotate(45deg)',
              transition: 'transform 0.6s'
            }}></div>
          </a>
        </div>

        <style>{`
          @keyframes float {
            0%, 100% { transform: translateY(0px) rotate(0deg); }
            50% { transform: translateY(-20px) rotate(180deg); }
          }
        `}</style>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)',
      position: 'relative'
    }}>
      {/* Background Pattern */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `radial-gradient(circle at 25px 25px, rgba(102, 126, 234, 0.05) 2px, transparent 0),
                          radial-gradient(circle at 75px 75px, rgba(102, 126, 234, 0.05) 2px, transparent 0)`,
        backgroundSize: '100px 100px',
        opacity: 0.6
      }}></div>

      {/* Header */}
      <div style={{
        width: '100%',
        backgroundColor: 'rgba(255, 255, 255, 0.9)',
        backdropFilter: 'blur(12px)',
        borderBottom: '1px solid rgba(102, 126, 234, 0.1)',
        position: 'sticky',
        top: 0,
        zIndex: 100
      }}>
        <div style={{
          maxWidth: '80rem',
          margin: '0 auto',
          padding: '20px 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <div style={{
              width: '48px',
              height: '48px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 20px rgba(102, 126, 234, 0.2)',
              transform: 'rotate(5deg)'
            }}>
              <span style={{ color: 'white', fontSize: '20px', transform: 'rotate(-5deg)' }}>🍱</span>
            </div>
            <div>
              <h1 style={{
                fontSize: '28px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.5px'
              }}>
                FoodSense AI
              </h1>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
            <span style={{
              fontSize: '15px',
              color: '#6b7280',
              backgroundColor: 'rgba(102, 126, 234, 0.08)',
              padding: '8px 16px',
              borderRadius: '12px',
              border: '1px solid rgba(102, 126, 234, 0.1)',
              fontWeight: '600',
              backdropFilter: 'blur(8px)'
            }}>
              👋 Hello, {user.name || user.email}
            </span>
            <button
              onClick={logout}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: 'white',
                fontWeight: '700',
                padding: '10px 20px',
                borderRadius: '14px',
                border: 'none',
                cursor: 'pointer',
                boxShadow: '0 8px 20px rgba(239, 68, 68, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                fontSize: '14px'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 12px 25px rgba(239, 68, 68, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 8px 20px rgba(239, 68, 68, 0.2)';
              }}
            >
              <span style={{ fontSize: '16px' }}>🚪</span>
              Logout
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        padding: '48px 24px',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{ 
          textAlign: 'center', 
          marginBottom: '48px',
          maxWidth: '600px'
        }}>
          <div style={{
            background: 'rgba(255, 255, 255, 0.8)',
            backdropFilter: 'blur(12px)',
            padding: '32px',
            borderRadius: '20px',
            boxShadow: '0 15px 40px rgba(0, 0, 0, 0.08)',
            border: '1px solid rgba(102, 126, 234, 0.1)'
          }}>
            <h2 style={{
              fontSize: '36px',
              fontWeight: '800',
              color: '#1f2937',
              marginBottom: '16px',
              letterSpacing: '-0.5px'
            }}>
              Analyze Your Food 🍽️
            </h2>
            <p style={{
              color: '#6b7280',
              fontSize: '18px',
              lineHeight: '1.7',
              fontWeight: '500'
            }}>
              Upload a food image to get detailed analysis, nutrition facts, and smart suggestions powered by advanced AI
            </p>
          </div>
        </div>
        
        <div style={{
          width: '100%',
          maxWidth: '800px',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '40px'
        }}>
          <UploadForm user={user} setResult={setResult} />
          {result && <ResultCard result={result} />}
        </div>
      </div>
    </div>
  );
};

export default Home;