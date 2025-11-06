const ResultCard = ({ result }) => {
  const hasLabels = Array.isArray(result?.imageLabels) && result.imageLabels.length > 0;
  const hasMacros = result?.macros && (result.macros.protein || result.macros.fat || result.macros.carbs || result.macros.calories);
  const hasDiseaseRisks = Array.isArray(result?.diseaseRisks) && result.diseaseRisks.length > 0;
  const hasHealthWarnings = Array.isArray(result?.healthWarnings) && result.healthWarnings.length > 0;
  const hasExtendedMacros = result?.macros && (result.macros.sugar || result.macros.fiber || result.macros.sodium || result.macros.cholesterol || result.macros.saturatedFat);
  
  // Determine health score color
  const getHealthScoreColor = (score) => {
    if (score >= 70) return '#10b981'; // Green
    if (score >= 50) return '#f59e0b'; // Yellow
    return '#ef4444'; // Red
  };

  // Determine risk level color
  const getRiskColor = (riskLevel) => {
    if (riskLevel === 'High') return '#ef4444';
    if (riskLevel === 'Moderate') return '#f59e0b';
    return '#10b981';
  };

  // Format number to max 3 decimal places
  const formatNumber = (num) => {
    if (num === undefined || num === null) return '0';
    // Remove trailing zeros after decimal
    return parseFloat(num.toFixed(3)).toString();
  };

  // Nutrition facts with symbols and consistent styling
  const nutritionFacts = [
    { 
      label: 'PROTEIN', 
      value: formatNumber(result.macros?.protein || 0), 
      unit: 'g', 
      color: '#2563eb', 
      bg: 'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
      symbol: '🥩'
    },
    { 
      label: 'FAT', 
      value: formatNumber(result.macros?.fat || 0), 
      unit: 'g', 
      color: '#d97706', 
      bg: 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
      symbol: '🥑'
    },
    { 
      label: 'CARBS', 
      value: formatNumber(result.macros?.carbs || 0), 
      unit: 'g', 
      color: '#16a34a', 
      bg: 'linear-gradient(135deg, #dcfce7 0%, #bbf7d0 100%)',
      symbol: '🍚'
    },
    { 
      label: 'CALORIES', 
      value: formatNumber(result.macros?.calories || 0), 
      unit: '', 
      color: '#dc2626', 
      bg: 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)',
      symbol: '🔥'
    }
  ];

  const extendedNutritionFacts = [
    { 
      label: 'SUGAR', 
      value: formatNumber(result.macros?.sugar), 
      unit: 'g', 
      color: '#dc2626', 
      bg: '#fef2f2',
      symbol: '🍬'
    },
    { 
      label: 'FIBER', 
      value: formatNumber(result.macros?.fiber), 
      unit: 'g', 
      color: '#16a34a', 
      bg: '#f0fdf4',
      symbol: '🌾'
    },
    { 
      label: 'SODIUM', 
      value: formatNumber(result.macros?.sodium), 
      unit: 'mg', 
      color: '#2563eb', 
      bg: '#eff6ff',
      symbol: '🧂'
    },
    { 
      label: 'CHOLESTEROL', 
      value: formatNumber(result.macros?.cholesterol), 
      unit: 'mg', 
      color: '#7c3aed', 
      bg: '#faf5ff',
      symbol: '❤️'
    },
    { 
      label: 'SAT FAT', 
      value: formatNumber(result.macros?.saturatedFat), 
      unit: 'g', 
      color: '#d97706', 
      bg: '#fffbeb',
      symbol: '🧈'
    }
  ];

  return (
    <div style={{
      backgroundColor: 'rgba(255, 255, 255, 0.95)',
      backdropFilter: 'blur(20px)',
      marginTop: '24px',
      padding: '32px',
      borderRadius: '20px',
      boxShadow: '0 25px 50px rgba(0, 0, 0, 0.1)',
      width: '100%',
      maxWidth: '480px',
      border: '1px solid rgba(255, 255, 255, 0.2)',
      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    }} 
    onMouseEnter={(e) => {
      e.currentTarget.style.boxShadow = '0 35px 60px rgba(0, 0, 0, 0.15)';
      e.currentTarget.style.transform = 'translateY(-6px)';
    }}
    onMouseLeave={(e) => {
      e.currentTarget.style.boxShadow = '0 25px 50px rgba(0, 0, 0, 0.1)';
      e.currentTarget.style.transform = 'translateY(0)';
    }}>
      
      {/* Header Section with Health Score */}
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          width: '80px',
          height: '80px',
          background: `linear-gradient(135deg, ${getHealthScoreColor(result.healthScore || 50)} 0%, ${getHealthScoreColor(result.healthScore || 50)}80 100%)`,
          borderRadius: '50%',
          marginBottom: '16px',
          boxShadow: `0 10px 25px ${getHealthScoreColor(result.healthScore || 50)}40`,
          position: 'relative',
          overflow: 'hidden'
        }}>
          <span style={{ 
            color: 'white', 
            fontSize: '24px', 
            fontWeight: '800',
            position: 'relative',
            zIndex: 2
          }}>
            {result.healthScore || 'N/A'}
          </span>
          <div style={{
            position: 'absolute',
            top: '-10%',
            left: '-10%',
            width: '120%',
            height: '120%',
            background: 'radial-gradient(circle, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 70%)'
          }}></div>
        </div>
        <h3 style={{ 
          fontSize: '24px', 
          fontWeight: '800', 
          color: '#111827', 
          marginBottom: '8px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>Analysis Complete</h3>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          marginBottom: '16px'
        }}>
          <div style={{
            width: '12px',
            height: '12px',
            borderRadius: '50%',
            backgroundColor: getHealthScoreColor(result.healthScore || 50),
            boxShadow: `0 0 10px ${getHealthScoreColor(result.healthScore || 50)}`
          }}></div>
          <span style={{ 
            fontSize: '14px', 
            color: getHealthScoreColor(result.healthScore || 50),
            fontWeight: '700',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            {result.healthScore >= 70 ? 'Excellent Health' : result.healthScore >= 50 ? 'Moderate Health' : 'Needs Improvement'}
          </span>
        </div>
        <div style={{
          background: 'rgba(255, 255, 255, 0.8)',
          backdropFilter: 'blur(10px)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(102, 126, 234, 0.1)',
          boxShadow: '0 8px 25px rgba(0, 0, 0, 0.05)'
        }}>
          <p style={{ 
            color: '#1f2937', 
            fontSize: '16px', 
            fontWeight: '500', 
            lineHeight: '1.6', 
            margin: 0,
            textAlign: 'left'
          }}>
            {result.result}
          </p>
        </div>
      </div>

      {/* Suggestion Section */}
      <div style={{
        background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
        borderRadius: '16px',
        padding: '20px',
        border: '1px solid rgba(34, 197, 94, 0.2)',
        marginBottom: '24px',
        boxShadow: '0 8px 25px rgba(34, 197, 94, 0.1)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
          <div style={{
            width: '32px',
            height: '32px',
            background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(16, 185, 129, 0.3)'
          }}>
            <span style={{ fontSize: '16px', color: 'white' }}>💡</span>
          </div>
          <h4 style={{ fontSize: '16px', fontWeight: '700', color: '#065f46', margin: 0 }}>Health Suggestions</h4>
        </div>
        <p style={{ 
          color: '#374151', 
          fontSize: '14px', 
          lineHeight: '1.6', 
          margin: 0,
          fontWeight: '500'
        }}>
          {result.suggestions}
        </p>
      </div>

      {/* Disease Risks Section */}
      {hasDiseaseRisks && (
        <div style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(239, 68, 68, 0.2)',
          boxShadow: '0 8px 25px rgba(239, 68, 68, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)'
            }}>
              <span style={{ fontSize: '16px', color: 'white' }}>⚠️</span>
            </div>
            <h5 style={{ fontWeight: '700', color: '#991b1b', margin: 0, fontSize: '16px' }}>Health Risks</h5>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {result.diseaseRisks.slice(0, 3).map((risk, idx) => (
              <div key={idx} style={{
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '16px',
                borderRadius: '12px',
                border: `2px solid ${getRiskColor(risk.riskLevel)}20`,
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                  <span style={{ fontSize: '15px', fontWeight: '700', color: '#1f2937' }}>
                    {risk.disease}
                  </span>
                  <span style={{
                    fontSize: '12px',
                    fontWeight: '800',
                    background: `linear-gradient(135deg, ${getRiskColor(risk.riskLevel)} 0%, ${getRiskColor(risk.riskLevel)}80 100%)`,
                    color: 'white',
                    padding: '6px 12px',
                    borderRadius: '20px',
                    boxShadow: `0 4px 12px ${getRiskColor(risk.riskLevel)}40`
                  }}>
                    {risk.riskLevel} Risk
                  </span>
                </div>
                <p style={{ fontSize: '13px', color: '#6b7280', margin: '6px 0', lineHeight: '1.5', fontWeight: '500' }}>
                  {risk.reason}
                </p>
                <div style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  padding: '8px',
                  background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                  borderRadius: '8px',
                  marginTop: '8px'
                }}>
                  <span style={{ color: '#059669', fontSize: '14px', marginTop: '2px' }}>💡</span>
                  <p style={{ fontSize: '13px', color: '#065f46', fontWeight: '600', margin: 0, lineHeight: '1.4' }}>
                    {risk.recommendation}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Health Warnings Section */}
      {hasHealthWarnings && (
        <div style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(245, 158, 11, 0.2)',
          boxShadow: '0 8px 25px rgba(245, 158, 11, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(245, 158, 11, 0.3)'
            }}>
              <span style={{ fontSize: '16px', color: 'white' }}>🔔</span>
            </div>
            <h5 style={{ fontWeight: '700', color: '#92400e', margin: 0, fontSize: '16px' }}>Health Warnings</h5>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {result.healthWarnings.map((warning, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '12px',
                padding: '16px',
                background: 'rgba(255, 255, 255, 0.9)',
                borderRadius: '12px',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)'
              }}>
                <div style={{
                  width: '24px',
                  height: '24px',
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                  borderRadius: '6px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                  marginTop: '2px'
                }}>
                  <span style={{ color: 'white', fontSize: '12px', fontWeight: 'bold' }}>!</span>
                </div>
                <div style={{ flex: 1 }}>
                  <p style={{ fontSize: '14px', fontWeight: '700', color: '#1f2937', margin: '0 0 6px 0' }}>
                    {warning.issue}
                  </p>
                  <p style={{ fontSize: '13px', color: '#6b7280', margin: '0 0 8px 0', fontWeight: '500', lineHeight: '1.4' }}>
                    {warning.impact}
                  </p>
                  <div style={{
                    padding: '8px 12px',
                    background: 'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)',
                    borderRadius: '8px'
                  }}>
                    <p style={{ fontSize: '13px', color: '#065f46', fontWeight: '600', margin: 0, lineHeight: '1.4' }}>
                      💡 {warning.recommendation}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Image Labels Section */}
      {hasLabels && (
        <div style={{
          marginBottom: '24px',
          background: 'linear-gradient(135deg, #faf5ff 0%, #f3e8ff 100%)',
          borderRadius: '16px',
          padding: '20px',
          border: '1px solid rgba(168, 85, 247, 0.2)',
          boxShadow: '0 8px 25px rgba(168, 85, 247, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)'
            }}>
              <span style={{ fontSize: '16px', color: 'white' }}>🏷️</span>
            </div>
            <h5 style={{ fontWeight: '700', color: '#6b21a8', margin: 0, fontSize: '16px' }}>Detected Foods</h5>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {result.imageLabels.slice(0, 5).map((l, idx) => (
              <div key={idx} style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: 'rgba(255, 255, 255, 0.9)',
                padding: '14px 16px',
                borderRadius: '12px',
                border: '1px solid rgba(216, 180, 254, 0.3)',
                boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                transition: 'all 0.3s ease'
              }}>
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#1f2937' }}>{l.label}</span>
                <span style={{
                  fontSize: '13px',
                  fontWeight: '800',
                  background: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
                  color: 'white',
                  padding: '6px 12px',
                  borderRadius: '20px',
                  boxShadow: '0 4px 12px rgba(139, 92, 246, 0.3)',
                  minWidth: '60px',
                  textAlign: 'center'
                }}>
                  {(l.score * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Enhanced Macros Section */}
      {hasMacros && (
        <div style={{ marginBottom: '20px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '16px' }}>
            <div style={{
              width: '32px',
              height: '32px',
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              borderRadius: '10px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 4px 12px rgba(102, 126, 234, 0.3)'
            }}>
              <span style={{ fontSize: '16px', color: 'white' }}>📊</span>
            </div>
            <h5 style={{ fontWeight: '700', color: '#1f2937', margin: 0, fontSize: '16px' }}>Nutrition Facts</h5>
          </div>
          
          {/* Basic Macros Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '12px',
            marginBottom: hasExtendedMacros ? '20px' : '0'
          }}>
            {nutritionFacts.map((macro, idx) => (
              <div key={idx} style={{
                background: macro.bg,
                padding: '16px 12px',
                borderRadius: '14px',
                border: `2px solid ${macro.color}20`,
                boxShadow: '0 6px 20px rgba(0, 0, 0, 0.08)',
                transition: 'all 0.3s ease',
                minWidth: 0,
                overflow: 'hidden',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                height: '80px'
              }}>
                <div style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '10px',
                  flex: 1,
                  minWidth: 0
                }}>
                  <span style={{ 
                    fontSize: '20px', 
                    flexShrink: 0
                  }}>
                    {macro.symbol}
                  </span>
                  <div style={{ 
                    display: 'flex', 
                    flexDirection: 'column',
                    minWidth: 0,
                    flex: 1
                  }}>
                    <div style={{ 
                      color: macro.color, 
                      fontSize: '11px', 
                      fontWeight: '800', 
                      letterSpacing: '0.5px',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {macro.label}
                    </div>
                    <div style={{ 
                      fontSize: '18px', 
                      fontWeight: '800', 
                      color: '#111827',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis'
                    }}>
                      {macro.value}{macro.unit}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Extended Macros Grid */}
          {hasExtendedMacros && (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
              gap: '10px'
            }}>
              {extendedNutritionFacts
                .filter(macro => macro.value > 0)
                .map((macro, idx) => (
                <div key={idx} style={{
                  backgroundColor: macro.bg,
                  padding: '12px 10px',
                  borderRadius: '10px',
                  border: `2px solid ${macro.color}20`,
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.05)',
                  minWidth: 0,
                  overflow: 'hidden',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  height: '70px'
                }}>
                  <div style={{ 
                    display: 'flex', 
                    alignItems: 'center', 
                    gap: '8px',
                    flex: 1,
                    minWidth: 0
                  }}>
                    <span style={{ 
                      fontSize: '16px', 
                      flexShrink: 0
                    }}>
                      {macro.symbol}
                    </span>
                    <div style={{ 
                      display: 'flex', 
                      flexDirection: 'column',
                      minWidth: 0,
                      flex: 1
                    }}>
                      <div style={{ 
                        color: macro.color, 
                        fontSize: '9px', 
                        fontWeight: '800', 
                        letterSpacing: '0.3px',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {macro.label}
                      </div>
                      <div style={{ 
                        fontSize: '14px', 
                        fontWeight: '800', 
                        color: '#111827',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis'
                      }}>
                        {macro.value}{macro.unit}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ResultCard;