from flask import Flask, request, jsonify, render_template
from flask_cors import CORS
import numpy as np
import pickle
import os
import warnings
import logging

# ==============================
# Suppress TensorFlow and Python warnings
# ==============================
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'
warnings.filterwarnings("ignore")

# ==============================
# Suppress Flask/Werkzeug logs
# ==============================
log = logging.getLogger('werkzeug')
log.setLevel(logging.ERROR)

# ==============================
# Flask setup
# ==============================
app = Flask(__name__)
CORS(app)

# ==============================
# Load model and scaler
# ==============================
MODEL = None
SCALER = None

try:
    import tensorflow as tf
    MODEL = tf.keras.models.load_model('heart_disease_ann_model.h5')
    
    with open('scaler.pkl', 'rb') as file:
        SCALER = pickle.load(file)
    
    print("✅ Model and Scaler loaded successfully.")
except Exception as e:
    print(f"❌ FATAL Error loading model or scaler: {e}")

# ==============================
# Homepage route
# ==============================
@app.route('/')
def home():
    return render_template('index.html')

# ==============================
# Prediction endpoint
# ==============================
@app.route('/predict', methods=['POST'])
def predict():
    if not MODEL or not SCALER:
        return jsonify({'error': 'Model or scaler not loaded.'}), 500
    try:
        data = request.get_json(force=True)
        feature_keys = [
            "age", "sex", "cp", "trestbps", "chol", "fbs", 
            "restecg", "thalach", "exang", "oldpeak", "slope", "ca", "thal"
        ]
        features = [data[key] for key in feature_keys]
        input_data = np.array(features).reshape(1, -1)
        input_data_scaled = SCALER.transform(input_data)
        probability = MODEL.predict(input_data_scaled, verbose=0)[0][0]
        prediction_class = int(probability > 0.5)
        result_text = "Heart Disease Detected (High Risk)" if prediction_class else "No Heart Disease Detected (Low Risk)"
        return jsonify({
            'prediction': prediction_class,
            'result_text': result_text,
            'probability': float(f"{probability:.4f}"),
            'risk_level': f"Probability: {probability:.2f}"
        })
    except Exception as e:
        return jsonify({'error': str(e)}), 400

# ==============================
# Run Flask app
# ==============================
if __name__ == '__main__':
    print("\n✨ Heart Disease Prediction model is LIVE!")
    print("🚀 Running at: http://127.0.0.1:5000")
    app.run(debug=True)
