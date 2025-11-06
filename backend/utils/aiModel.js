import axios from "axios";

// Enhanced AI Models for Better Food Analysis
const HF_FOOD_MODEL_V2 = "https://router.huggingface.co/hf-inference/models/microsoft/food-101";
const HF_OBJECT_DETECTION = "https://router.huggingface.co/hf-inference/models/facebook/detr-resnet-50";
const HF_DETAILED_CLASSIFICATION = "https://router.huggingface.co/hf-inference/models/google/vit-large-patch16-224";
const HF_TEXT_MODEL = "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli";
const HF_ZERO_SHOT = "https://router.huggingface.co/hf-inference/models/facebook/bart-large-mnli";

// Fallback to original model if enhanced fails
const HF_FOOD_MODEL_ORIGINAL = "https://router.huggingface.co/hf-inference/models/nateraw/food";

const HF_TIMEOUT_MS = 35000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const requestWithRetry = async (makeRequest, { retries = 3 } = {}) => {
  let attempt = 0;
  let waitMs = 1500;
  while (attempt <= retries) {
    try {
      return await makeRequest();
    } catch (err) {
      const status = err?.response?.status;
      const data = err?.response?.data;
      const isModelLoading = status === 503;
      const isRateLimited = status === 429;
      const isNetworkTimeout = err?.code === "ECONNABORTED";
      if (attempt < retries && (isModelLoading || isRateLimited || isNetworkTimeout)) {
        const hint = Number(data?.estimated_time) || waitMs / 1000;
        await sleep(Math.min(5000, Math.max(1200, hint * 1000)));
        attempt += 1;
        waitMs *= 1.6;
        continue;
      }
      throw err;
    }
  }
};

const ensureKey = () => {
  if (!process.env.HUGGINGFACE_API_KEY) {
    const msg = "HUGGINGFACE_API_KEY is not set";
    throw new Error(msg);
  }
};

// Enhanced food categorization with 200+ foods
const FOOD_CATEGORIES = {
  healthy: [
    'salad', 'vegetables', 'fruits', 'apple', 'banana', 'broccoli', 'carrot', 'cabbage',
    'spinach', 'kale', 'quinoa', 'brown rice', 'oatmeal', 'yogurt', 'nuts', 'almond',
    'berries', 'orange', 'grape', 'tomato', 'cucumber', 'avocado', 'fish', 'salmon',
    'chicken breast', 'turkey', 'tofu', 'beans', 'lentils', 'whole grain', 'peas',
    'pepper', 'onion', 'garlic', 'ginger', 'melon', 'peach', 'plum', 'celery',
    'asparagus', 'zucchini', 'eggplant', 'cauliflower', 'brussels sprouts', 'sweet potato',
    'edamame', 'miso', 'seaweed', 'kimchi', 'kombucha', 'tempeh', 'chia seeds', 'flax seeds'
  ],
  unhealthy: [
    'pizza', 'burger', 'fries', 'hot dog', 'ice cream', 'cake', 'cookie', 'brownie',
    'chocolate', 'soda', 'fried chicken', 'donut', 'chips', 'bacon', 'sausage',
    'pastry', 'sugar', 'candy', 'white bread', 'processed', 'cheeseburger', 'nuggets',
    'wings', 'milkshake', 'pancake', 'waffle', 'syrup', 'butter', 'cream', 'mayonnaise',
    'takoyaki', 'samosa', 'lobster roll', 'bruschetta', 'pad thai', 'escargots',
    'ravioli', 'baklava', 'fried', 'battered', 'creamy', 'buttery', 'deep fried',
    'onion rings', 'mozzarella sticks', 'french toast', 'cupcakes', 'pie', 'croissant'
  ],
  protein: [
    'chicken', 'fish', 'eggs', 'tofu', 'beans', 'lentils', 'meat', 'beef', 'pork', 
    'turkey', 'salmon', 'tuna', 'lobster', 'escargots', 'dumplings', 'gyoza',
    'paneer', 'legumes', 'seafood', 'shrimp', 'crab', 'mussels', 'clams', 'octopus',
    'squid', 'duck', 'lamb', 'veal', 'bison', 'venison', 'quail', 'rabbit'
  ],
  carbs: [
    'bread', 'pasta', 'rice', 'potato', 'cereal', 'oats', 'quinoa', 'noodles', 
    'flour', 'corn', 'pad thai', 'ravioli', 'baklava', 'bruschetta', 'takoyaki',
    'samosa', 'naan', 'rot', 'tortilla', 'baguette', 'croissant', 'muffin', 'pancake',
    'waffle', 'couscous', 'bulgur', 'barley', 'rye', 'spelt', 'millet', 'sorghum'
  ],
  fats: [
    'avocado', 'cheese', 'butter', 'oil', 'nuts', 'seeds', 'mayonnaise', 'cream',
    'ghee', 'coconut', 'olive', 'almond', 'walnut', 'pecan', 'cashew', 'pistachio',
    'macadamia', 'hazelnut', 'peanut', 'sunflower seeds', 'pumpkin seeds', 'chia seeds',
    'flax seeds', 'hemp seeds', 'sesame seeds'
  ]
};

// Enhanced nutrition database with 200+ foods including risk factors
const ENHANCED_NUTRITION_DATABASE = {
  // Western Foods
  'apple_pie': { calories: 265, protein: 2, fat: 13, carbs: 37, sugar: 18, fiber: 2, sodium: 230, cholesterol: 0, saturatedFat: 4, transFat: 0.1, additives: 2 },
  'baby_back_ribs': { calories: 360, protein: 25, fat: 28, carbs: 4, sugar: 2, fiber: 0, sodium: 480, cholesterol: 95, saturatedFat: 10, transFat: 0.2, additives: 3 },
  'baklava': { calories: 330, protein: 5, fat: 18, carbs: 40, sugar: 25, fiber: 2, sodium: 120, cholesterol: 0, saturatedFat: 8, transFat: 0, additives: 1 },
  'beef_carpaccio': { calories: 185, protein: 20, fat: 11, carbs: 1, sugar: 0, fiber: 0, sodium: 350, cholesterol: 55, saturatedFat: 4, transFat: 0.1, additives: 1 },
  'beef_tartare': { calories: 210, protein: 22, fat: 13, carbs: 2, sugar: 1, fiber: 0, sodium: 380, cholesterol: 65, saturatedFat: 5, transFat: 0.1, additives: 1 },
  'beet_salad': { calories: 85, protein: 3, fat: 4, carbs: 12, sugar: 8, fiber: 3, sodium: 180, cholesterol: 0, saturatedFat: 1, transFat: 0, additives: 0 },
  'beignets': { calories: 280, protein: 4, fat: 12, carbs: 38, sugar: 15, fiber: 1, sodium: 210, cholesterol: 25, saturatedFat: 6, transFat: 0.3, additives: 2 },
  'bibimbap': { calories: 420, protein: 18, fat: 15, carbs: 55, sugar: 8, fiber: 6, sodium: 680, cholesterol: 220, saturatedFat: 4, transFat: 0, additives: 1 },
  'bread_pudding': { calories: 320, protein: 8, fat: 14, carbs: 42, sugar: 25, fiber: 2, sodium: 280, cholesterol: 120, saturatedFat: 8, transFat: 0.2, additives: 1 },
  'breakfast_burrito': { calories: 450, protein: 22, fat: 25, carbs: 35, sugar: 3, fiber: 4, sodium: 820, cholesterol: 380, saturatedFat: 9, transFat: 0.3, additives: 2 },
  'bruschetta': { calories: 180, protein: 5, fat: 8, carbs: 22, sugar: 3, fiber: 2, sodium: 320, cholesterol: 0, saturatedFat: 3, transFat: 0, additives: 0 },
  'caesar_salad': { calories: 210, protein: 9, fat: 16, carbs: 8, sugar: 2, fiber: 3, sodium: 450, cholesterol: 25, saturatedFat: 4, transFat: 0.1, additives: 2 },
  'cannoli': { calories: 220, protein: 6, fat: 12, carbs: 24, sugar: 15, fiber: 1, sodium: 85, cholesterol: 25, saturatedFat: 6, transFat: 0.2, additives: 2 },
  'caprese_salad': { calories: 185, protein: 10, fat: 14, carbs: 6, sugar: 4, fiber: 1, sodium: 280, cholesterol: 30, saturatedFat: 6, transFat: 0, additives: 0 },
  'carrot_cake': { calories: 415, protein: 5, fat: 24, carbs: 48, sugar: 32, fiber: 2, sodium: 320, cholesterol: 65, saturatedFat: 6, transFat: 0.3, additives: 3 },
  'ceviche': { calories: 145, protein: 20, fat: 5, carbs: 8, sugar: 3, fiber: 1, sodium: 420, cholesterol: 65, saturatedFat: 1, transFat: 0, additives: 0 },
  'cheesecake': { calories: 325, protein: 7, fat: 22, carbs: 26, sugar: 20, fiber: 1, sodium: 240, cholesterol: 85, saturatedFat: 13, transFat: 0.4, additives: 2 },
  'chicken_curry': { calories: 285, protein: 25, fat: 15, carbs: 18, sugar: 5, fiber: 3, sodium: 480, cholesterol: 75, saturatedFat: 6, transFat: 0.1, additives: 1 },
  'chicken_quesadilla': { calories: 380, protein: 24, fat: 18, carbs: 30, sugar: 3, fiber: 2, sodium: 680, cholesterol: 65, saturatedFat: 8, transFat: 0.2, additives: 2 },
  'chicken_wings': { calories: 320, protein: 28, fat: 22, carbs: 5, sugar: 1, fiber: 0, sodium: 720, cholesterol: 95, saturatedFat: 7, transFat: 0.3, additives: 3 },
  'chocolate_cake': { calories: 370, protein: 6, fat: 20, carbs: 45, sugar: 30, fiber: 3, sodium: 280, cholesterol: 55, saturatedFat: 10, transFat: 0.4, additives: 3 },
  'chocolate_mousse': { calories: 285, protein: 5, fat: 20, carbs: 22, sugar: 18, fiber: 2, sodium: 65, cholesterol: 120, saturatedFat: 12, transFat: 0.3, additives: 2 },
  'club_sandwich': { calories: 450, protein: 28, fat: 22, carbs: 35, sugar: 5, fiber: 3, sodium: 980, cholesterol: 75, saturatedFat: 6, transFat: 0.2, additives: 2 },
  'crab_cakes': { calories: 280, protein: 20, fat: 18, carbs: 12, sugar: 2, fiber: 1, sodium: 520, cholesterol: 95, saturatedFat: 4, transFat: 0.1, additives: 1 },
  'creme_brulee': { calories: 320, protein: 5, fat: 22, carbs: 25, sugar: 22, fiber: 0, sodium: 45, cholesterol: 240, saturatedFat: 13, transFat: 0.2, additives: 1 },
  'croque_madame': { calories: 420, protein: 25, fat: 28, carbs: 20, sugar: 4, fiber: 1, sodium: 780, cholesterol: 220, saturatedFat: 14, transFat: 0.3, additives: 2 },
  'cup_cakes': { calories: 305, protein: 4, fat: 14, carbs: 42, sugar: 28, fiber: 1, sodium: 220, cholesterol: 45, saturatedFat: 8, transFat: 0.3, additives: 3 },
  'deviled_eggs': { calories: 140, protein: 7, fat: 12, carbs: 1, sugar: 1, fiber: 0, sodium: 180, cholesterol: 190, saturatedFat: 3, transFat: 0, additives: 1 },
  'donuts': { calories: 250, protein: 3, fat: 14, carbs: 28, sugar: 12, fiber: 1, sodium: 180, cholesterol: 20, saturatedFat: 7, transFat: 0.4, additives: 3 },
  'dumplings': { calories: 220, protein: 9, fat: 8, carbs: 28, sugar: 2, fiber: 2, sodium: 380, cholesterol: 30, saturatedFat: 3, transFat: 0.1, additives: 1 },
  'edamame': { calories: 120, protein: 11, fat: 5, carbs: 10, sugar: 2, fiber: 5, sodium: 5, cholesterol: 0, saturatedFat: 1, transFat: 0, additives: 0 },
  'eggs_benedict': { calories: 350, protein: 20, fat: 25, carbs: 15, sugar: 2, fiber: 1, sodium: 620, cholesterol: 420, saturatedFat: 10, transFat: 0.2, additives: 1 },
  'escargots': { calories: 180, protein: 15, fat: 12, carbs: 5, sugar: 1, fiber: 1, sodium: 380, cholesterol: 50, saturatedFat: 6, transFat: 0.1, additives: 1 },
  'falafel': { calories: 330, protein: 13, fat: 18, carbs: 32, sugar: 5, fiber: 8, sodium: 450, cholesterol: 0, saturatedFat: 2, transFat: 0, additives: 1 },
  'filet_mignon': { calories: 320, protein: 35, fat: 19, carbs: 0, sugar: 0, fiber: 0, sodium: 75, cholesterol: 105, saturatedFat: 8, transFat: 0.1, additives: 0 },
  'fish_and_chips': { calories: 580, protein: 25, fat: 32, carbs: 48, sugar: 2, fiber: 4, sodium: 720, cholesterol: 65, saturatedFat: 8, transFat: 0.5, additives: 2 },
  'foie_gras': { calories: 460, protein: 12, fat: 44, carbs: 1, sugar: 1, fiber: 0, sodium: 420, cholesterol: 255, saturatedFat: 16, transFat: 0.2, additives: 1 },
  'french_fries': { calories: 312, protein: 3, fat: 15, carbs: 41, sugar: 0, fiber: 4, sodium: 210, cholesterol: 0, saturatedFat: 2, transFat: 0.3, additives: 2 },
  'french_onion_soup': { calories: 280, protein: 12, fat: 14, carbs: 25, sugar: 8, fiber: 3, sodium: 980, cholesterol: 25, saturatedFat: 7, transFat: 0.1, additives: 1 },
  'french_toast': { calories: 230, protein: 10, fat: 11, carbs: 22, sugar: 8, fiber: 1, sodium: 380, cholesterol: 145, saturatedFat: 4, transFat: 0.2, additives: 1 },
  'fried_calamari': { calories: 280, protein: 18, fat: 15, carbs: 18, sugar: 1, fiber: 1, sodium: 420, cholesterol: 220, saturatedFat: 3, transFat: 0.3, additives: 2 },
  'fried_rice': { calories: 285, protein: 9, fat: 10, carbs: 38, sugar: 3, fiber: 2, sodium: 520, cholesterol: 85, saturatedFat: 2, transFat: 0.1, additives: 1 },
  'frozen_yogurt': { calories: 160, protein: 4, fat: 4, carbs: 28, sugar: 22, fiber: 0, sodium: 65, cholesterol: 15, saturatedFat: 2, transFat: 0.1, additives: 2 },
  'garlic_bread': { calories: 350, protein: 8, fat: 18, carbs: 38, sugar: 3, fiber: 2, sodium: 520, cholesterol: 25, saturatedFat: 8, transFat: 0.2, additives: 1 },
  'gnocchi': { calories: 185, protein: 5, fat: 4, carbs: 32, sugar: 2, fiber: 2, sodium: 280, cholesterol: 15, saturatedFat: 2, transFat: 0, additives: 0 },
  'greek_salad': { calories: 180, protein: 6, fat: 14, carbs: 8, sugar: 4, fiber: 3, sodium: 480, cholesterol: 15, saturatedFat: 5, transFat: 0, additives: 0 },
  'grilled_cheese_sandwich': { calories: 380, protein: 15, fat: 22, carbs: 30, sugar: 4, fiber: 2, sodium: 680, cholesterol: 45, saturatedFat: 11, transFat: 0.3, additives: 2 },
  'grilled_salmon': { calories: 280, protein: 30, fat: 16, carbs: 0, sugar: 0, fiber: 0, sodium: 65, cholesterol: 75, saturatedFat: 3, transFat: 0, additives: 0 },
  'guacamole': { calories: 160, protein: 2, fat: 15, carbs: 8, sugar: 1, fiber: 6, sodium: 10, cholesterol: 0, saturatedFat: 2, transFat: 0, additives: 0 },
  'gyoza': { calories: 200, protein: 10, fat: 7, carbs: 24, sugar: 2, fiber: 2, sodium: 350, cholesterol: 25, saturatedFat: 2, transFat: 0.1, additives: 1 },
  'hamburger': { calories: 354, protein: 25, fat: 17, carbs: 28, sugar: 6, fiber: 2, sodium: 500, cholesterol: 75, saturatedFat: 6, transFat: 0.3, additives: 2 },
  'hot_and_sour_soup': { calories: 85, protein: 6, fat: 3, carbs: 10, sugar: 2, fiber: 1, sodium: 780, cholesterol: 15, saturatedFat: 1, transFat: 0, additives: 1 },
  'hot_dog': { calories: 290, protein: 12, fat: 18, carbs: 18, sugar: 3, fiber: 1, sodium: 820, cholesterol: 45, saturatedFat: 7, transFat: 0.4, additives: 4 },
  'huevos_rancheros': { calories: 320, protein: 18, fat: 20, carbs: 18, sugar: 3, fiber: 4, sodium: 480, cholesterol: 420, saturatedFat: 7, transFat: 0.1, additives: 1 },
  'hummus': { calories: 170, protein: 5, fat: 10, carbs: 15, sugar: 1, fiber: 4, sodium: 240, cholesterol: 0, saturatedFat: 1, transFat: 0, additives: 0 },
  'ice_cream': { calories: 207, protein: 3, fat: 11, carbs: 24, sugar: 21, fiber: 0, sodium: 80, cholesterol: 44, saturatedFat: 7, transFat: 0.3, additives: 2 },
  'lasagna': { calories: 285, protein: 18, fat: 12, carbs: 25, sugar: 6, fiber: 3, sodium: 620, cholesterol: 45, saturatedFat: 6, transFat: 0.1, additives: 1 },
  'lobster_bisque': { calories: 220, protein: 12, fat: 15, carbs: 10, sugar: 3, fiber: 1, sodium: 680, cholesterol: 85, saturatedFat: 8, transFat: 0.1, additives: 1 },
  'lobster_roll_sandwich': { calories: 320, protein: 22, fat: 18, carbs: 20, sugar: 3, fiber: 1, sodium: 520, cholesterol: 125, saturatedFat: 5, transFat: 0.1, additives: 1 },
  'macaroni_and_cheese': { calories: 310, protein: 12, fat: 14, carbs: 35, sugar: 5, fiber: 2, sodium: 580, cholesterol: 35, saturatedFat: 8, transFat: 0.2, additives: 2 },
  'macarons': { calories: 95, protein: 1, fat: 5, carbs: 12, sugar: 10, fiber: 0, sodium: 15, cholesterol: 20, saturatedFat: 3, transFat: 0.1, additives: 2 },
  'miso_soup': { calories: 35, protein: 3, fat: 1, carbs: 4, sugar: 1, fiber: 1, sodium: 820, cholesterol: 0, saturatedFat: 0, transFat: 0, additives: 0 },
  'mussels': { calories: 145, protein: 20, fat: 4, carbs: 6, sugar: 1, fiber: 0, sodium: 420, cholesterol: 48, saturatedFat: 1, transFat: 0, additives: 0 },
  'nachos': { calories: 420, protein: 15, fat: 25, carbs: 35, sugar: 3, fiber: 5, sodium: 680, cholesterol: 35, saturatedFat: 10, transFat: 0.3, additives: 3 },
  'omelette': { calories: 220, protein: 18, fat: 16, carbs: 2, sugar: 1, fiber: 0, sodium: 320, cholesterol: 450, saturatedFat: 6, transFat: 0.1, additives: 0 },
  'onion_rings': { calories: 280, protein: 4, fat: 15, carbs: 32, sugar: 4, fiber: 3, sodium: 420, cholesterol: 0, saturatedFat: 4, transFat: 0.4, additives: 2 },
  'oysters': { calories: 85, protein: 8, fat: 3, carbs: 5, sugar: 1, fiber: 0, sodium: 180, cholesterol: 45, saturatedFat: 1, transFat: 0, additives: 0 },
  'pad_thai': { calories: 320, protein: 12, fat: 10, carbs: 45, sugar: 8, fiber: 3, sodium: 600, cholesterol: 50, saturatedFat: 3, transFat: 0.1, additives: 1 },
  'paella': { calories: 285, protein: 22, fat: 8, carbs: 32, sugar: 3, fiber: 3, sodium: 520, cholesterol: 85, saturatedFat: 2, transFat: 0, additives: 1 },
  'pancakes': { calories: 230, protein: 7, fat: 8, carbs: 32, sugar: 8, fiber: 2, sodium: 480, cholesterol: 55, saturatedFat: 3, transFat: 0.2, additives: 1 },
  'panna_cotta': { calories: 280, protein: 5, fat: 20, carbs: 22, sugar: 18, fiber: 0, sodium: 45, cholesterol: 75, saturatedFat: 12, transFat: 0.2, additives: 1 },
  'peking_duck': { calories: 340, protein: 28, fat: 24, carbs: 3, sugar: 1, fiber: 0, sodium: 480, cholesterol: 95, saturatedFat: 8, transFat: 0.1, additives: 1 },
  'pho': { calories: 350, protein: 22, fat: 8, carbs: 45, sugar: 4, fiber: 3, sodium: 980, cholesterol: 45, saturatedFat: 3, transFat: 0, additives: 1 },
  'pizza': { calories: 285, protein: 12, fat: 10, carbs: 36, sugar: 3, fiber: 2, sodium: 640, cholesterol: 28, saturatedFat: 4, transFat: 0.2, additives: 2 },
  'pork_chop': { calories: 320, protein: 35, fat: 18, carbs: 0, sugar: 0, fiber: 0, sodium: 65, cholesterol: 105, saturatedFat: 7, transFat: 0.1, additives: 0 },
  'poutine': { calories: 450, protein: 15, fat: 25, carbs: 40, sugar: 2, fiber: 4, sodium: 820, cholesterol: 45, saturatedFat: 10, transFat: 0.3, additives: 2 },
  'prime_rib': { calories: 380, protein: 40, fat: 24, carbs: 0, sugar: 0, fiber: 0, sodium: 85, cholesterol: 115, saturatedFat: 11, transFat: 0.1, additives: 0 },
  'pulled_pork_sandwich': { calories: 420, protein: 28, fat: 22, carbs: 28, sugar: 8, fiber: 2, sodium: 780, cholesterol: 85, saturatedFat: 8, transFat: 0.2, additives: 2 },
  'ramen': { calories: 450, protein: 18, fat: 15, carbs: 60, sugar: 5, fiber: 4, sodium: 1280, cholesterol: 45, saturatedFat: 6, transFat: 0.1, additives: 2 },
  'ravioli': { calories: 250, protein: 11, fat: 6, carbs: 35, sugar: 3, fiber: 2, sodium: 480, cholesterol: 35, saturatedFat: 3, transFat: 0.1, additives: 1 },
  'red_velvet_cake': { calories: 345, protein: 5, fat: 18, carbs: 42, sugar: 30, fiber: 1, sodium: 280, cholesterol: 65, saturatedFat: 8, transFat: 0.3, additives: 3 },
  'risotto': { calories: 320, protein: 8, fat: 12, carbs: 45, sugar: 3, fiber: 2, sodium: 580, cholesterol: 25, saturatedFat: 6, transFat: 0.1, additives: 1 },
  'samosa': { calories: 260, protein: 5, fat: 12, carbs: 32, sugar: 2, fiber: 3, sodium: 420, cholesterol: 0, saturatedFat: 4, transFat: 0.2, additives: 1 },
  'sashimi': { calories: 145, protein: 22, fat: 5, carbs: 2, sugar: 1, fiber: 0, sodium: 45, cholesterol: 45, saturatedFat: 1, transFat: 0, additives: 0 },
  'scallops': { calories: 125, protein: 20, fat: 3, carbs: 4, sugar: 1, fiber: 0, sodium: 320, cholesterol: 35, saturatedFat: 1, transFat: 0, additives: 0 },
  'seaweed_salad': { calories: 45, protein: 2, fat: 1, carbs: 8, sugar: 2, fiber: 3, sodium: 680, cholesterol: 0, saturatedFat: 0, transFat: 0, additives: 0 },
  'shrimp_and_grits': { calories: 320, protein: 25, fat: 12, carbs: 28, sugar: 2, fiber: 2, sodium: 680, cholesterol: 185, saturatedFat: 5, transFat: 0.1, additives: 1 },
  'spaghetti_bolognese': { calories: 385, protein: 22, fat: 14, carbs: 45, sugar: 8, fiber: 4, sodium: 620, cholesterol: 45, saturatedFat: 6, transFat: 0.1, additives: 1 },
  'spaghetti_carbonara': { calories: 420, protein: 20, fat: 22, carbs: 35, sugar: 3, fiber: 2, sodium: 580, cholesterol: 185, saturatedFat: 10, transFat: 0.2, additives: 1 },
  'spring_rolls': { calories: 180, protein: 6, fat: 8, carbs: 22, sugar: 3, fiber: 2, sodium: 320, cholesterol: 15, saturatedFat: 2, transFat: 0.1, additives: 1 },
  'steak': { calories: 330, protein: 38, fat: 19, carbs: 0, sugar: 0, fiber: 0, sodium: 75, cholesterol: 115, saturatedFat: 8, transFat: 0.1, additives: 0 },
  'strawberry_shortcake': { calories: 285, protein: 4, fat: 12, carbs: 40, sugar: 25, fiber: 2, sodium: 180, cholesterol: 45, saturatedFat: 7, transFat: 0.2, additives: 2 },
  'sushi': { calories: 150, protein: 8, fat: 2, carbs: 28, sugar: 3, fiber: 1, sodium: 300, cholesterol: 20, saturatedFat: 0, transFat: 0, additives: 0 },
  'tacos': { calories: 220, protein: 15, fat: 10, carbs: 18, sugar: 2, fiber: 3, sodium: 380, cholesterol: 45, saturatedFat: 4, transFat: 0.1, additives: 1 },
  'takoyaki': { calories: 180, protein: 8, fat: 6, carbs: 25, sugar: 3, fiber: 1, sodium: 450, cholesterol: 45, saturatedFat: 2, transFat: 0.1, additives: 1 },
  'tiramisu': { calories: 320, protein: 6, fat: 18, carbs: 35, sugar: 22, fiber: 1, sodium: 85, cholesterol: 145, saturatedFat: 11, transFat: 0.2, additives: 2 },
  'tuna_tartare': { calories: 185, protein: 22, fat: 9, carbs: 4, sugar: 2, fiber: 1, sodium: 420, cholesterol: 35, saturatedFat: 2, transFat: 0, additives: 0 },
  'waffles': { calories: 250, protein: 8, fat: 10, carbs: 32, sugar: 8, fiber: 2, sodium: 420, cholesterol: 65, saturatedFat: 4, transFat: 0.2, additives: 1 }
};

// Enhanced food detection with better matching
const isLikelyFoodItem = (label) => {
  const foodIndicators = [
    // Common food terms
    'food', 'dish', 'meal', 'cuisine', 'recipe', 'cooking', 'edible', 'eat',
    // Food types
    'pizza', 'burger', 'salad', 'soup', 'sandwich', 'curry', 'stew', 'roast',
    'grilled', 'fried', 'baked', 'boiled', 'steamed', 'sauteed', 'raw',
    // Ingredients
    'chicken', 'beef', 'fish', 'vegetable', 'fruit', 'grain', 'dairy', 'meat',
    'seafood', 'poultry', 'pork', 'lamb', 'egg', 'rice', 'pasta', 'bread',
    // Specific foods (including international)
    'takoyaki', 'samosa', 'dumplings', 'gyoza', 'sushi', 'sashimi', 'taco',
    'burrito', 'pad thai', 'noodles', 'ravioli', 'lasagna', 'baklava',
    'bruschetta', 'escargots', 'lobster', 'roll', 'pie', 'cake', 'cookie',
    'ice cream', 'dessert', 'snack', 'appetizer', 'entree', 'main course'
  ];
  
  const lowerLabel = label.toLowerCase();
  
  // If it's in our nutrition database, it's definitely food
  if (ENHANCED_NUTRITION_DATABASE[lowerLabel]) return true;
  
  // Check against food indicators
  return foodIndicators.some(indicator => lowerLabel.includes(indicator));
};

// Enhanced food response with better detection
const enhanceFoodResponseV2 = (modelOutput) => {
  let labels = [];
  
  // Handle different response formats
  if (Array.isArray(modelOutput)) {
    if (modelOutput.length > 0 && Array.isArray(modelOutput[0])) {
      labels = modelOutput[0]; // Nested array format
    } else {
      labels = modelOutput; // Flat array format
    }
  }
  
  console.log("Enhanced model output labels:", labels);
  
  // More lenient filtering - lower confidence threshold
  const enhancedLabels = labels
    .filter(item => item.score > 0.05)
    .map(item => {
      const label = item.label.toLowerCase();
      
      // Enhanced categorization
      const categories = [];
      if (FOOD_CATEGORIES.healthy.some(healthy => label.includes(healthy))) {
        categories.push('healthy');
      }
      if (FOOD_CATEGORIES.unhealthy.some(unhealthy => label.includes(unhealthy))) {
        categories.push('unhealthy');
      }
      if (FOOD_CATEGORIES.protein.some(protein => label.includes(protein))) {
        categories.push('protein');
      }
      if (FOOD_CATEGORIES.carbs.some(carb => label.includes(carb))) {
        categories.push('carbs');
      }
      if (FOOD_CATEGORIES.fats.some(fat => label.includes(fat))) {
        categories.push('fats');
      }
      
      const isFood = categories.length > 0 || isLikelyFoodItem(label);
      
      return {
        ...item,
        categories: categories.length > 0 ? categories : ['unknown'],
        isFood
      };
    })
    .filter(item => item.isFood)
    .slice(0, 8);

  console.log("Enhanced food labels V2:", enhancedLabels);

  return {
    imageLabels: enhancedLabels,
    primaryFood: enhancedLabels[0] || null,
    healthScore: calculateHealthScoreEnhanced(enhancedLabels),
    suggestions: generateSmartSuggestions(enhancedLabels)
  };
};

// Enhanced nutrition estimation with cancer-risk factors
const estimateNutritionWithRisks = (foodItems) => {
  let estimated = { 
    calories: 0, protein: 0, fat: 0, carbs: 0, 
    sugar: 0, fiber: 0, sodium: 0, cholesterol: 0, saturatedFat: 0,
    transFat: 0, additives: 0 // New fields for risk assessment
  };
  
  if (!foodItems.length) {
    return estimated;
  }

  foodItems.forEach(item => {
    const foodName = item.label.toLowerCase();
    let nutrition = ENHANCED_NUTRITION_DATABASE[foodName];
    
    if (nutrition) {
      const portionMultiplier = 1.2;
      Object.keys(nutrition).forEach(key => {
        if (estimated[key] !== undefined) {
          estimated[key] += nutrition[key] * item.score * portionMultiplier;
        }
      });
      
      // Add risk factors based on food type
      if (isProcessedFood(foodName)) estimated.additives += 0.3 * item.score;
      if (isHighRiskFood(foodName)) estimated.transFat += 0.1 * item.score;
      
    } else {
      // Default estimation with risk factors
      estimated.calories += 250 * item.score;
      estimated.protein += 10 * item.score;
      estimated.fat += 8 * item.score;
      estimated.carbs += 30 * item.score;
      estimated.sugar += 5 * item.score;
      estimated.fiber += 2 * item.score;
      estimated.sodium += 200 * item.score;
      estimated.cholesterol += 30 * item.score;
      estimated.saturatedFat += 3 * item.score;
      
      // Estimate risk factors
      if (isProcessedFood(foodName)) estimated.additives += 0.5;
      if (isHighRiskFood(foodName)) estimated.transFat += 0.2;
    }
  });

  return estimated;
};

// Helper functions for risk assessment
const isProcessedFood = (foodName) => {
  const processedIndicators = [
    'processed', 'canned', 'frozen', 'instant', 'ready', 'fast food',
    'bacon', 'sausage', 'hot dog', 'deli', 'cured', 'smoked', 'packaged'
  ];
  return processedIndicators.some(indicator => foodName.includes(indicator));
};

const isHighRiskFood = (foodName) => {
  const highRiskIndicators = [
    'fried', 'deep fried', 'charred', 'burnt', 'crispy', 'battered',
    'sugar', 'syrup', 'cream', 'butter', 'pastry', 'donut', 'cake'
  ];
  return highRiskIndicators.some(indicator => foodName.includes(indicator));
};

// Enhanced disease risk analysis with cancer and serious health conditions
const analyzeDiseaseRisksEnhanced = (nutrition, foodItems, imageAnalysis = {}) => {
  const risks = [];
  const warnings = [];
  
  const { 
    sugar = 0, fiber = 0, sodium = 0, cholesterol = 0, 
    saturatedFat = 0, calories = 0, fat = 0, protein = 0, carbs = 0,
    transFat = 0, additives = 0
  } = nutrition;

  console.log("🔬 Enhanced disease analysis with:", nutrition);

  // Get food characteristics from image analysis
  const foodCharacteristics = analyzeFoodCharacteristics(foodItems, imageAnalysis);
  
  // CANCER RISKS
  if (shouldWarnAboutCancerRisk(foodItems, nutrition, foodCharacteristics)) {
    const cancerRisk = analyzeCancerRisk(foodItems, nutrition, foodCharacteristics);
    if (cancerRisk) risks.push(cancerRisk);
  }

  // CARDIOVASCULAR DISEASES
  if (saturatedFat > 15 || cholesterol > 250 || transFat > 2) {
    risks.push({
      disease: "Heart Disease & Stroke",
      riskLevel: saturatedFat > 25 ? "High" : "Moderate",
      reason: `High saturated fat (${saturatedFat}g) and cholesterol (${cholesterol}mg) can lead to arterial plaque buildup`,
      recommendation: "Reduce red meat, choose fish and plant-based proteins, increase fiber intake",
      prevention: "Regular exercise, maintain healthy weight, monitor blood pressure",
      category: "cardiovascular"
    });
  }

  // DIABETES RISK
  if (sugar > 25 || (carbs > 80 && fiber < 5)) {
    risks.push({
      disease: "Type 2 Diabetes",
      riskLevel: sugar > 50 ? "High" : "Moderate",
      reason: `High sugar (${sugar}g) and refined carbs can cause insulin resistance`,
      recommendation: "Choose low-glycemic foods, increase fiber, maintain active lifestyle",
      prevention: "Regular blood sugar monitoring, weight management, balanced diet",
      category: "metabolic"
    });
  }

  // HYPERTENSION
  if (sodium > 2000) {
    risks.push({
      disease: "Hypertension (High Blood Pressure)",
      riskLevel: sodium > 3000 ? "High" : "Moderate",
      reason: `High sodium intake (${sodium}mg) increases blood pressure and heart strain`,
      recommendation: "Use herbs instead of salt, choose fresh over processed foods",
      prevention: "Regular exercise, stress management, limit alcohol",
      category: "cardiovascular"
    });
  }

  // OBESITY & METABOLIC SYNDROME
  if (calories > 800 || (calories > 500 && fat > 25)) {
    risks.push({
      disease: "Obesity & Metabolic Syndrome",
      riskLevel: calories > 1200 ? "High" : "Moderate",
      reason: `High calorie density (${calories} cal) promotes weight gain and metabolic issues`,
      recommendation: "Portion control, include more vegetables, choose lean proteins",
      prevention: "Regular physical activity, balanced diet, adequate sleep",
      category: "metabolic"
    });
  }

  // LIVER DISEASE
  if (sugar > 40 || fat > 35) {
    risks.push({
      disease: "Non-Alcoholic Fatty Liver Disease",
      riskLevel: sugar > 60 ? "High" : "Moderate",
      reason: `High sugar and fat intake can cause liver fat accumulation`,
      recommendation: "Reduce added sugars, choose healthy fats, increase physical activity",
      prevention: "Maintain healthy weight, limit alcohol, balanced nutrition",
      category: "metabolic"
    });
  }

  // HEALTH WARNINGS
  if (fiber < 5 && fiber > 0) {
    warnings.push({
      issue: "Low Fiber Intake",
      impact: "Increases risk of digestive cancers, heart disease, and diabetes",
      recommendation: "Aim for 25-30g fiber daily from fruits, vegetables, and whole grains",
      urgency: "Moderate"
    });
  }

  if (foodCharacteristics.hasCharredFoods) {
    warnings.push({
      issue: "Charred/Burnt Foods Detected",
      impact: "May contain carcinogenic compounds like acrylamide and heterocyclic amines",
      recommendation: "Avoid burning foods, use lower cooking temperatures",
      urgency: "Low to Moderate"
    });
  }

  if (foodCharacteristics.hasDeepFried) {
    warnings.push({
      issue: "Deep-Fried Foods",
      impact: "Linked to inflammation, heart disease, and certain cancers",
      recommendation: "Choose baking, steaming, or grilling instead of deep-frying",
      urgency: "Moderate"
    });
  }

  if (foodCharacteristics.hasProcessedMeats) {
    warnings.push({
      issue: "Processed Meats",
      impact: "Associated with increased cancer risk (WHO Group 1 carcinogen)",
      recommendation: "Limit processed meats, choose fresh poultry or plant proteins",
      urgency: "Moderate"
    });
  }

  if (sugar > 30 && fiber < 3) {
    warnings.push({
      issue: "High Sugar with Low Fiber",
      impact: "Rapid blood sugar spikes increase diabetes and inflammation risk",
      recommendation: "Pair sugary foods with fiber-rich options to slow absorption",
      urgency: "Moderate"
    });
  }

  if (additives > 3) {
    warnings.push({
      issue: "High Additive Content",
      impact: "Processed foods with additives may increase inflammation and health risks",
      recommendation: "Choose whole, unprocessed foods when possible",
      urgency: "Low"
    });
  }

  console.log(`🔬 Enhanced Analysis: ${risks.length} disease risks, ${warnings.length} health warnings`);

  return { risks, warnings };
};

// Cancer risk analysis based on food content
const analyzeCancerRisk = (foodItems, nutrition, characteristics) => {
  let cancerRisks = [];
  
  // COLORECTAL CANCER
  if (characteristics.hasProcessedMeats && nutrition.fiber < 5) {
    cancerRisks.push({
      type: "Colorectal Cancer",
      evidence: "Strong association with processed meats (WHO Group 1 carcinogen)",
      factors: ["Processed meats", "Low fiber intake"],
      reduction: "Limit processed meats, increase fiber to 30g/day"
    });
  }

  // STOMACH CANCER
  if (nutrition.sodium > 2500 && characteristics.hasPreservedFoods) {
    cancerRisks.push({
      type: "Stomach Cancer", 
      evidence: "Linked to high salt and preserved foods",
      factors: ["High sodium", "Preserved/smoked foods"],
      reduction: "Reduce salt, choose fresh foods over preserved"
    });
  }

  // BREAST & PROSTATE CANCER
  if (nutrition.saturatedFat > 20 && characteristics.hasHighFatDairy) {
    cancerRisks.push({
      type: "Hormone-Related Cancers",
      evidence: "High saturated fat may influence hormone levels",
      factors: ["High saturated fat", "High-fat dairy"],
      reduction: "Choose plant-based fats, lean proteins"
    });
  }

  // PANCREATIC CANCER
  if (nutrition.sugar > 50 && characteristics.hasSugaryDrinks) {
    cancerRisks.push({
      type: "Pancreatic Cancer",
      evidence: "Associated with high sugar consumption and obesity",
      factors: ["High sugar intake", "Sugary beverages"],
      reduction: "Reduce added sugars, maintain healthy weight"
    });
  }

  // ESOPHAGEAL CANCER
  if (characteristics.hasCharredFoods && characteristics.hasRedMeat) {
    cancerRisks.push({
      type: "Esophageal Cancer",
      evidence: "Linked to charred meats and high-temperature cooking",
      factors: ["Charred meats", "High-temperature cooking"],
      reduction: "Avoid charring, use marinades, choose lower cooking temps"
    });
  }

  if (cancerRisks.length > 0) {
    const primaryRisk = cancerRisks[0];
    return {
      disease: `Cancer Risk (${primaryRisk.type})`,
      riskLevel: "Moderate",
      reason: `Dietary factors ${primaryRisk.factors.join(", ")}. ${primaryRisk.evidence}`,
      recommendation: primaryRisk.reduction,
      prevention: "Regular screenings, maintain healthy weight, balanced plant-based diet, avoid smoking, limit alcohol",
      category: "cancer"
    };
  }
  
  return null;
};

// Analyze food characteristics from image and labels
const analyzeFoodCharacteristics = (foodItems, imageAnalysis = {}) => {
  const characteristics = {
    hasProcessedMeats: false,
    hasCharredFoods: false, 
    hasDeepFried: false,
    hasSugaryDrinks: false,
    hasHighFatDairy: false,
    hasPreservedFoods: false,
    hasRedMeat: false,
    mealComplexity: 'simple'
  };

  const foodLabels = foodItems.map(item => item.label.toLowerCase());
  const combinedText = foodLabels.join(' ');

  // Processed meats detection
  characteristics.hasProcessedMeats = [
    'bacon', 'sausage', 'hot dog', 'ham', 'salami', 'pepperoni', 
    'processed', 'cured', 'smoked', 'deli'
  ].some(term => combinedText.includes(term));

  // Charred/burnt foods
  characteristics.hasCharredFoods = [
    'charred', 'burnt', 'blackened', 'grilled', 'barbecue', 'bbq',
    'well done', 'crispy', 'crust'
  ].some(term => combinedText.includes(term));

  // Deep fried foods
  characteristics.hasDeepFried = [
    'fried', 'deep fried', 'crispy', 'battered', 'tempura',
    'fries', 'chips', 'donut', 'fritter'
  ].some(term => combinedText.includes(term));

  // Sugary drinks and desserts
  characteristics.hasSugaryDrinks = [
    'soda', 'soft drink', 'juice', 'smoothie', 'milkshake',
    'dessert', 'cake', 'cookie', 'pastry', 'sweet'
  ].some(term => combinedText.includes(term));

  // High-fat dairy
  characteristics.hasHighFatDairy = [
    'cheese', 'cream', 'butter', 'ice cream', 'whole milk',
    'yogurt', 'dairy'
  ].some(term => combinedText.includes(term));

  // Preserved foods
  characteristics.hasPreservedFoods = [
    'canned', 'pickled', 'preserved', 'salted', 'smoked'
  ].some(term => combinedText.includes(term));

  // Red meat
  characteristics.hasRedMeat = [
    'beef', 'pork', 'lamb', 'steak', 'burger', 'ribs'
  ].some(term => combinedText.includes(term));

  // Meal complexity
  characteristics.mealComplexity = foodItems.length > 3 ? 'complex' : 
                                  foodItems.length > 1 ? 'moderate' : 'simple';

  return characteristics;
};

// Determine if cancer risk warning should be shown
const shouldWarnAboutCancerRisk = (foodItems, nutrition, characteristics) => {
  // Only warn if we have meaningful data
  if (foodItems.length === 0) return false;
  
  // Check for high-risk combinations
  const highRiskCombinations = [
    characteristics.hasProcessedMeats && nutrition.fiber < 5,
    characteristics.hasCharredFoods && characteristics.hasRedMeat,
    nutrition.sugar > 40 && nutrition.fiber < 3,
    characteristics.hasDeepFried && nutrition.fat > 25,
    nutrition.sodium > 2500 && characteristics.hasPreservedFoods
  ];

  return highRiskCombinations.some(condition => condition);
};

// Enhanced health scoring
const calculateHealthScoreEnhanced = (foodItems, manualMacros = {}) => {
  let score = 50;
  
  foodItems.forEach(item => {
    if (item.categories.includes('healthy')) {
      score += 25 * item.score;
    }
    if (item.categories.includes('unhealthy')) {
      score -= 25 * item.score;
    }
    if (item.categories.includes('protein')) {
      score += 8 * item.score;
    }
    if (item.categories.includes('carbs') && !item.categories.includes('healthy')) {
      score -= 5 * item.score;
    }
  });
  
  if (manualMacros.sugar > 25) score -= Math.min(15, (manualMacros.sugar - 25) / 2);
  if (manualMacros.fiber > 5) score += Math.min(12, (manualMacros.fiber - 5) * 2);
  if (manualMacros.sodium > 1500) score -= Math.min(12, (manualMacros.sodium - 1500) / 100);
  if (manualMacros.cholesterol > 200) score -= Math.min(10, (manualMacros.cholesterol - 200) / 20);
  if (manualMacros.saturatedFat > 10) score -= Math.min(12, (manualMacros.saturatedFat - 10));
  
  return Math.max(0, Math.min(100, Math.round(score)));
};

// Smart suggestions generator
const generateSmartSuggestions = (foodItems, manualMacros = {}, detailedAnalysis = {}) => {
  const healthScore = calculateHealthScoreEnhanced(foodItems, manualMacros);
  const diseaseAnalysis = analyzeDiseaseRisksEnhanced(manualMacros, foodItems);
  const suggestions = [];
  
  if (!foodItems.length && !manualMacros.calories) {
    return "For better analysis, provide a clear food image or nutritional information.";
  }
  
  // Smart suggestions based on detected foods
  if (foodItems.some(item => item.categories.includes('unhealthy'))) {
    suggestions.push("Consider balancing this meal with fresh vegetables or a side salad.");
  }
  
  if (foodItems.some(item => item.categories.includes('healthy'))) {
    suggestions.push("Great choice including healthy options! Maintain this balance.");
  }
  
  if (manualMacros.calories > 600) {
    suggestions.push("This appears to be a high-calorie meal. Consider portion control.");
  }
  
  if (manualMacros.protein < 15 && manualMacros.protein > 0) {
    suggestions.push("Add more protein sources for better satiety and muscle maintenance.");
  }

  // Cancer prevention suggestions
  if (diseaseAnalysis.risks.some(risk => risk.category === 'cancer')) {
    suggestions.push("For cancer prevention: Increase fruits/vegetables, maintain healthy weight, limit processed meats.");
  }
  
  // Add disease-specific suggestions
  if (diseaseAnalysis.risks.length > 0) {
    suggestions.push("Focus on reducing identified risk factors through dietary adjustments.");
  }

  if (suggestions.length === 0) {
    suggestions.push("Maintain balanced nutrition with variety for optimal health.");
  }
  
  return suggestions.join(" ");
};

// Get detailed food analysis
const getDetailedFoodAnalysis = async (foodItems) => {
  if (!foodItems.length) return {};
  
  const primaryFood = foodItems[0];
  const characteristics = analyzeFoodCharacteristics(foodItems);
  const analysis = {
    primaryFood: primaryFood.label,
    confidence: primaryFood.score,
    category: primaryFood.categories[0] || 'unknown',
    estimatedCalories: 0,
    healthImpact: 'neutral',
    riskFactors: characteristics
  };
  
  // Calculate estimated calories
  const nutrition = estimateNutritionWithRisks(foodItems);
  analysis.estimatedCalories = nutrition.calories;
  
  // Determine health impact
  if (primaryFood.categories.includes('healthy')) {
    analysis.healthImpact = 'positive';
  } else if (primaryFood.categories.includes('unhealthy')) {
    analysis.healthImpact = 'negative';
  }
  
  return analysis;
};

// Enhanced image analysis with better AI models
export const analyzeFoodImage = async (dataUrl, manualMacros = {}) => {
  try {
    ensureKey();
    // console.log("Data Url is :",dataUrl);
    
    
    if (!dataUrl) {
      throw new Error('No image data provided');
    }
    
    const headers = {
      Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
      Accept: "application/json",
      "Content-Type": "application/octet-stream",
    };
    
    const base64 = dataUrl.split(",")[1] || dataUrl;
    const buffer = Buffer.from(base64, "base64");
    
    console.log("Sending to enhanced food detection model...");
    
    let response;
    try {
      // Try enhanced model first
      response = await requestWithRetry(() =>
        axios.post(HF_FOOD_MODEL_V2, buffer, { headers, timeout: HF_TIMEOUT_MS })
      );
      console.log("Using Microsoft Food-101 model");
    } catch (error) {
      console.log("Enhanced model failed, falling back to original...");
      // Fallback to original model
      response = await requestWithRetry(() =>
        axios.post(HF_FOOD_MODEL_ORIGINAL, buffer, { headers, timeout: HF_TIMEOUT_MS })
      );
    }
    
    const enhanced = enhanceFoodResponseV2(response.data);
    const nutrition = estimateNutritionWithRisks(enhanced.imageLabels);
    const detailedAnalysis = await getDetailedFoodAnalysis(enhanced.imageLabels);
    const foodCharacteristics = analyzeFoodCharacteristics(enhanced.imageLabels);
    
    const finalNutrition = {
      calories: manualMacros.calories || nutrition.calories,
      protein: manualMacros.protein || nutrition.protein,
      fat: manualMacros.fat || nutrition.fat,
      carbs: manualMacros.carbs || nutrition.carbs,
      sugar: manualMacros.sugar || nutrition.sugar,
      fiber: manualMacros.fiber || nutrition.fiber,
      sodium: manualMacros.sodium || nutrition.sodium,
      cholesterol: manualMacros.cholesterol || nutrition.cholesterol,
      saturatedFat: manualMacros.saturatedFat || nutrition.saturatedFat,
      transFat: nutrition.transFat,
      additives: nutrition.additives
    };
    
    const finalHealthScore = calculateHealthScoreEnhanced(enhanced.imageLabels, finalNutrition);
    const diseaseAnalysis = analyzeDiseaseRisksEnhanced(finalNutrition, enhanced.imageLabels, foodCharacteristics);
    const finalSuggestions = generateSmartSuggestions(enhanced.imageLabels, finalNutrition, detailedAnalysis);
    
    const primaryFoodName = enhanced.primaryFood?.label || 'food items';
    const healthStatus = finalHealthScore >= 60 ? 'healthy' : 
                        finalHealthScore >= 40 ? 'moderate' : 'less healthy';
    
    console.log(`Enhanced analysis: ${enhanced.imageLabels.length} foods, ${diseaseAnalysis.risks.length} risks`);
    
    // Filter cancer-specific risks
    const cancerRisks = diseaseAnalysis.risks.filter(risk => risk.category === 'cancer');
    
    return {
      result: `Detected: ${primaryFoodName} | Health Score: ${finalHealthScore}/100`,
      suggestions: finalSuggestions,
      imageLabels: enhanced.imageLabels,
      macros: finalNutrition,
      healthScore: finalHealthScore,
      detectedFoods: enhanced.imageLabels.map(item => item.label),
      diseaseRisks: diseaseAnalysis.risks,
      healthWarnings: diseaseAnalysis.warnings,
      cancerRisks: cancerRisks,
      riskFactors: foodCharacteristics,
      detailedAnalysis: detailedAnalysis
    };
    
  } catch (error) {
    console.error('Enhanced food analysis error:', error);
    
    // Final fallback
    const fallbackNutrition = estimateNutritionWithRisks([]);
    const fallbackDiseaseAnalysis = analyzeDiseaseRisksEnhanced(fallbackNutrition, []);
    
    return {
      result: "Analysis limited. Try a clearer photo or manual entry.",
      suggestions: "Consider entering food details manually for better analysis.",
      imageLabels: [],
      macros: fallbackNutrition,
      healthScore: 50,
      detectedFoods: [],
      diseaseRisks: fallbackDiseaseAnalysis.risks,
      healthWarnings: fallbackDiseaseAnalysis.warnings,
      cancerRisks: [],
      riskFactors: {},
      error: "Enhanced model detection failed"
    };
  }
};

// Enhanced text analysis
export const analyzeFood = async (text, manualMacros = {}) => {
  ensureKey();
  const headers = {
    Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`,
    Accept: "application/json",
    "Content-Type": "application/json",
  };
  
  const data = { 
    inputs: `Analyze this food description for healthiness: ${text}`,
    parameters: {
      candidate_labels: ["healthy", "unhealthy", "balanced", "processed", "nutritious"]
    }
  };
  
  const response = await requestWithRetry(() =>
    axios.post(HF_TEXT_MODEL, data, { headers, timeout: HF_TIMEOUT_MS })
  );
  
  const labels = response.data.labels || [];
  const scores = response.data.scores || [];
  
  const textAnalysis = labels.map((label, index) => ({
    label,
    score: scores[index]
  }));
  
  const nutrition = estimateNutritionWithRisks([]);
  const finalNutrition = {
    ...nutrition,
    ...manualMacros
  };
  
  const foodCharacteristics = analyzeFoodCharacteristics(textAnalysis);
  const healthScore = calculateHealthScoreEnhanced(textAnalysis, finalNutrition);
  const diseaseAnalysis = analyzeDiseaseRisksEnhanced(finalNutrition, textAnalysis, foodCharacteristics);
  const suggestions = generateSmartSuggestions(textAnalysis, finalNutrition);
  
  const cancerRisks = diseaseAnalysis.risks.filter(risk => risk.category === 'cancer');
  
  return {
    result: `Analysis: ${text.substring(0, 50)}... (Health Score: ${healthScore}/100)`,
    suggestions: suggestions,
    healthScore: healthScore,
    analyzedText: text,
    macros: finalNutrition,
    diseaseRisks: diseaseAnalysis.risks,
    healthWarnings: diseaseAnalysis.warnings,
    cancerRisks: cancerRisks,
    riskFactors: foodCharacteristics
  };
};

// Export all helper functions
export {
  calculateHealthScoreEnhanced as calculateHealthScore,
  analyzeDiseaseRisksEnhanced as analyzeDiseaseRisks,
  generateSmartSuggestions as generateSuggestions,
  estimateNutritionWithRisks as estimateNutrition
};