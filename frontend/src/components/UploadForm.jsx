import { useState } from "react";
import { API } from "../utils/api";

const UploadForm = ({ user, setResult }) => {
  const [inputType, setInputType] = useState("text");
  const [textDescription, setTextDescription] = useState("");
  const [imagePreview, setImagePreview] = useState(null);
  const [imageBase64, setImageBase64] = useState("");
  const [foodName, setFoodName] = useState("");
  const [loading, setLoading] = useState(false);
  
  // Basic macros
  const [protein, setProtein] = useState("");
  const [fat, setFat] = useState("");
  const [carbs, setCarbs] = useState("");
  const [calories, setCalories] = useState("");
  
  // Additional nutritional parameters
  const [sugar, setSugar] = useState("");
  const [fiber, setFiber] = useState("");
  const [sodium, setSodium] = useState("");
  const [cholesterol, setCholesterol] = useState("");
  const [saturatedFat, setSaturatedFat] = useState("");

  const onPickImage = async (file) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result;
      setImagePreview(base64);
      setImageBase64(base64);
    };
    reader.readAsDataURL(file);
  };

  const buildPayload = () => {
    if (inputType === "text") {
      return { inputType, inputData: textDescription, userId: user._id };
    }
    if (inputType === "image") {
      return { inputType, imageData: imageBase64, userId: user._id };
    }
    // manual - with enhanced parameters
    return {
      inputType,
      userId: user._id,
      foodName,
      macros: {
        protein: Number(protein || 0),
        fat: Number(fat || 0),
        carbs: Number(carbs || 0),
        calories: Number(calories || 0),
        sugar: Number(sugar || 0),
        fiber: Number(fiber || 0),
        sodium: Number(sodium || 0),
        cholesterol: Number(cholesterol || 0),
        saturatedFat: Number(saturatedFat || 0),
      },
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = buildPayload();
      const { data } = await API.post("/food/check", payload);
      setResult(data);
      // Reset all form fields
      setTextDescription("");
      setImagePreview(null);
      setImageBase64("");
      setFoodName("");
      setProtein("");
      setFat("");
      setCarbs("");
      setCalories("");
      setSugar("");
      setFiber("");
      setSodium("");
      setCholesterol("");
      setSaturatedFat("");
    } catch (error) {
      const message = error?.message || "Error analyzing food.";
      setResult({
        result: `Error analyzing food: ${message}`,
        suggestions: "Check your internet connection and API key. If the model is cold-starting, try again in a few seconds.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        backdropFilter: 'blur(20px)',
        padding: '32px',
        borderRadius: '20px',
        boxShadow: '0 20px 40px rgba(0, 0, 0, 0.1)',
        width: '100%',
        maxWidth: '480px',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        border: '1px solid rgba(255, 255, 255, 0.2)'
      }}
    >
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: '60px',
          height: '60px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          borderRadius: '16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '0 auto 16px',
          boxShadow: '0 10px 25px rgba(102, 126, 234, 0.3)'
        }}>
          <span style={{ fontSize: '24px', color: 'white' }}>🍽️</span>
        </div>
        <h2 style={{
          fontSize: '24px',
          fontWeight: '800',
          color: '#1f2937',
          marginBottom: '8px',
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text'
        }}>Analyze Your Food</h2>
        <p style={{
          color: '#6b7280',
          fontSize: '14px',
          fontWeight: '500'
        }}>Choose your preferred input method</p>
      </div>
      
      <div>
        <label style={{
          display: 'block',
          fontSize: '14px',
          fontWeight: '600',
          color: '#374151',
          marginBottom: '8px'
        }}>
          Input Method
        </label>
        <select
          value={inputType}
          onChange={(e) => setInputType(e.target.value)}
          style={{
            width: '100%',
            border: '2px solid #e5e7eb',
            borderRadius: '12px',
            padding: '12px 16px',
            fontSize: '15px',
            fontWeight: '500',
            backgroundColor: 'rgba(255, 255, 255, 0.8)',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            cursor: 'pointer'
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#667eea';
            e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e5e7eb';
            e.target.style.boxShadow = 'none';
          }}
        >
          <option value="text">📝 Enter Food Description</option>
          <option value="image">🖼️ Upload Food Image</option>
          <option value="manual">⚡ Enter Nutrition Details</option>
        </select>
      </div>

      {inputType === "text" && (
        <div>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Food Description
          </label>
          <textarea
            placeholder="e.g. Fried rice with too much oil, grilled chicken salad, fresh fruit bowl, etc."
            style={{
              width: '100%',
              border: '2px solid #e5e7eb',
              borderRadius: '12px',
              padding: '14px 16px',
              fontSize: '15px',
              fontWeight: '500',
              resize: 'vertical',
              minHeight: '120px',
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              backgroundColor: 'rgba(255, 255, 255, 0.8)'
            }}
            value={textDescription}
            onChange={(e) => setTextDescription(e.target.value)}
            onFocus={(e) => {
              e.target.style.borderColor = '#667eea';
              e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
            }}
            onBlur={(e) => {
              e.target.style.borderColor = '#e5e7eb';
              e.target.style.boxShadow = 'none';
            }}
          />
        </div>
      )}

      {inputType === "image" && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}>
          <label style={{
            display: 'block',
            fontSize: '14px',
            fontWeight: '600',
            color: '#374151',
            marginBottom: '8px'
          }}>
            Upload Food Image
          </label>
          <div style={{
            border: '2px dashed #e5e7eb',
            borderRadius: '12px',
            padding: '20px',
            textAlign: 'center',
            transition: 'all 0.3s ease',
            backgroundColor: 'rgba(255, 255, 255, 0.5)'
          }}>
            <input
              type="file"
              accept="image/*"
              style={{
                width: '100%',
                cursor: 'pointer'
              }}
              onChange={(e) => onPickImage(e.target.files?.[0])}
            />
            <p style={{
              color: '#6b7280',
              fontSize: '14px',
              marginTop: '8px'
            }}>
              Click to upload or drag and drop
            </p>
          </div>
          {imagePreview && (
            <div style={{
              position: 'relative',
              borderRadius: '12px',
              overflow: 'hidden',
              boxShadow: '0 8px 25px rgba(0, 0, 0, 0.1)'
            }}>
              <img
                src={imagePreview}
                alt="preview"
                style={{
                  width: '100%',
                  height: '200px',
                  objectFit: 'cover',
                  borderRadius: '12px'
                }}
              />
            </div>
          )}
        </div>
      )}

      {inputType === "manual" && (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '20px',
          maxHeight: '400px',
          overflowY: 'auto',
          paddingRight: '8px'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              Food Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Grilled Chicken Salad"
              style={{
                width: '100%',
                border: '2px solid #e5e7eb',
                borderRadius: '12px',
                padding: '14px 16px',
                fontSize: '15px',
                fontWeight: '500',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                backgroundColor: 'rgba(255, 255, 255, 0.8)'
              }}
              value={foodName}
              onChange={(e) => setFoodName(e.target.value)}
              onFocus={(e) => {
                e.target.style.borderColor = '#667eea';
                e.target.style.boxShadow = '0 0 0 3px rgba(102, 126, 234, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e5e7eb';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          
          <div>
            <h3 style={{
              fontSize: '16px',
              fontWeight: '700',
              color: '#374151',
              marginBottom: '12px',
              paddingBottom: '8px',
              borderBottom: '2px solid #f3f4f6'
            }}>Nutritional Information</h3>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: '1fr 1fr', 
              gap: '16px'
            }}>
              {[
                { label: "Protein (g)", value: protein, setter: setProtein, placeholder: "0" },
                { label: "Fat (g)", value: fat, setter: setFat, placeholder: "0" },
                { label: "Carbs (g)", value: carbs, setter: setCarbs, placeholder: "0" },
                { label: "Calories", value: calories, setter: setCalories, placeholder: "0" },
                { label: "Sugar (g)", value: sugar, setter: setSugar, placeholder: "0" },
                { label: "Fiber (g)", value: fiber, setter: setFiber, placeholder: "0" },
                { label: "Sodium (mg)", value: sodium, setter: setSodium, placeholder: "0" },
                { label: "Cholesterol (mg)", value: cholesterol, setter: setCholesterol, placeholder: "0" },
                { label: "Saturated Fat (g)", value: saturatedFat, setter: setSaturatedFat, placeholder: "0" }
              ].map((field, index) => (
                <div key={index}>
                  <label style={{
                    display: 'block',
                    fontSize: '12px',
                    fontWeight: '600',
                    color: '#6b7280',
                    marginBottom: '4px'
                  }}>
                    {field.label}
                  </label>
                  <input
                    type="number"
                    min="0"
                    step={field.label.includes('mg') ? "1" : "0.1"}
                    placeholder={field.placeholder}
                    style={{
                      width: '100%',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '10px 12px',
                      fontSize: '14px',
                      fontWeight: '500',
                      transition: 'all 0.3s ease',
                      backgroundColor: 'rgba(255, 255, 255, 0.8)'
                    }}
                    value={field.value}
                    onChange={(e) => field.setter(e.target.value)}
                    onFocus={(e) => {
                      e.target.style.borderColor = '#667eea';
                      e.target.style.boxShadow = '0 0 0 2px rgba(102, 126, 234, 0.1)';
                    }}
                    onBlur={(e) => {
                      e.target.style.borderColor = '#e5e7eb';
                      e.target.style.boxShadow = 'none';
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <button
        type="submit"
        style={{
          background: loading || (inputType === "image" && !imageBase64) 
            ? '#9ca3af' 
            : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
          color: 'white',
          padding: '16px 24px',
          borderRadius: '14px',
          border: 'none',
          cursor: loading || (inputType === "image" && !imageBase64) ? 'not-allowed' : 'pointer',
          fontSize: '16px',
          fontWeight: '700',
          boxShadow: loading || (inputType === "image" && !imageBase64) 
            ? 'none' 
            : '0 15px 35px rgba(102, 126, 234, 0.3)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          opacity: loading || (inputType === "image" && !imageBase64) ? 0.7 : 1,
          position: 'relative',
          overflow: 'hidden'
        }}
        disabled={loading || (inputType === "image" && !imageBase64)}
        onMouseEnter={(e) => {
          if (!loading && !(inputType === "image" && !imageBase64)) {
            e.target.style.transform = 'translateY(-2px)';
            e.target.style.boxShadow = '0 20px 40px rgba(102, 126, 234, 0.4)';
          }
        }}
        onMouseLeave={(e) => {
          if (!loading && !(inputType === "image" && !imageBase64)) {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = '0 15px 35px rgba(102, 126, 234, 0.3)';
          }
        }}
      >
        {loading ? (
          <>
            <span style={{ marginRight: '8px' }}>⏳</span>
            Analyzing Food...
          </>
        ) : (
          <>
            <span style={{ marginRight: '8px' }}>🔍</span>
            Analyze Food
          </>
        )}
      </button>
    </form>
  );
};

export default UploadForm;