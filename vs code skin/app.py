import os
import io
import numpy as np
import datetime
import uuid
from PIL import Image
from flask import Flask, request, jsonify, render_template, url_for
from keras.models import load_model
import joblib

# --- Configuration ---
MODEL_PATH = 'skin_disease_cnn.h5' 
LABEL_ENCODER_PATH = 'label_encoder.pkl'
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}
IMG_HEIGHT, IMG_WIDTH = 128, 128 
HISTORY_IMAGES_FOLDER = 'static/history_images'

app = Flask(__name__, static_folder='static', template_folder='templates')

# --- Global History Store (REPLACE with DB in production) ---
PREDICTION_HISTORY = [] 

# --- Static Malignant/Benign Classification Map ---
# Used in app.py to categorize history entries
CLASSIFICATION_MAP = {
    'akiec': 'Malignant',   # Actinic Keratoses
    'bcc': 'Malignant',     # Basal Cell Carcinoma
    'bkl': 'Benign',        # Benign Keratosis-like lesions
    'df': 'Benign',         # Dermatofibroma
    'mel': 'Malignant',     # Melanoma
    'nv': 'Benign',         # Melanocytic Nevi (Moles)
    'vasc': 'Benign'        # Vascular lesions
}


# --- Load Assets ---
try:
    model = load_model(MODEL_PATH, compile=False)
    label_encoder = joblib.load(LABEL_ENCODER_PATH)
    CLASS_NAMES = [f"{c} ({CLASSIFICATION_MAP.get(c, 'Unknown')})" for c in label_encoder.classes_]
    print(f"✅ Model and Label Encoder loaded. Total classes: {len(label_encoder.classes_)}")
except Exception as e:
    print(f"FATAL ERROR: Could not load assets. Check paths. Error: {e}")
    model = None

def allowed_file(filename):
    return '.' in filename and \
           filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

# --- Image Preprocessing Function (FIXES 4-CHANNEL ERROR) ---
def preprocess_image(image_file):
    """Loads, converts to RGB (3 channels), resizes, and normalizes the image."""
    try:
        img = Image.open(io.BytesIO(image_file.read()))
        
        # FIX: Convert to RGB to ensure 3 channels
        if img.mode != 'RGB':
            img = img.convert('RGB')
            
        img = img.resize((IMG_HEIGHT, IMG_WIDTH))
        
        img_array = np.array(img, dtype=np.float32)
        img_array /= 255.0 
        
        img_array = np.expand_dims(img_array, axis=0)
        
        return img_array
    except Exception as e:
        print(f"Preprocessing error: {e}")
        return None

# --- Flask Routes ---

@app.route('/', methods=['GET'])
def index():
    """Renders the main input page."""
    return render_template('input.html')

@app.route('/history', methods=['GET'])
def history():
    """Renders the history page."""
    return render_template('history.html', history=PREDICTION_HISTORY)

@app.route('/predict', methods=['POST'])
def predict():
    """Handles the image upload and model prediction."""
    if model is None:
        return jsonify({'success': False, 'error': 'AI Model is not loaded on server.'}), 500

    if 'file' not in request.files:
        return jsonify({'success': False, 'error': 'No image file uploaded.'}), 400
    
    file = request.files['file']
    if file.filename == '':
        return jsonify({'success': False, 'error': 'No selected file.'}), 400
    
    if file and allowed_file(file.filename):
        # Read file content for processing and reset pointer for saving later
        file_bytes = file.read()
        file.seek(0)
        
        img_array = preprocess_image(io.BytesIO(file_bytes))

        if img_array is None:
            return jsonify({'success': False, 'error': 'Failed to process image file (corrupted or format issue).'}), 400

        try:
            predictions = model.predict(img_array)
            predicted_class_index = np.argmax(predictions[0]) 
            confidence = float(np.max(predictions[0]) * 100)
            
            # Get the short class name (e.g., 'mel') for mapping
            predicted_class_name_short = label_encoder.classes_[predicted_class_index]
            # Get the display name (e.g., Melanoma (MEL))
            predicted_class_name = predicted_class_name_short.upper() 
            
            # Get the malignant/benign status
            classification_type = CLASSIFICATION_MAP.get(predicted_class_name_short, 'Unknown')
            
            # --- History Logging ---
            if not os.path.exists(HISTORY_IMAGES_FOLDER):
                 os.makedirs(HISTORY_IMAGES_FOLDER)
                 
            unique_filename = str(uuid.uuid4()) + '.' + file.filename.rsplit('.', 1)[1].lower()
            history_img_path = os.path.join(HISTORY_IMAGES_FOLDER, unique_filename)
            file.save(history_img_path)
            
            history_record = {
                'id': str(uuid.uuid4()),
                'timestamp': datetime.datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
                'class_name': predicted_class_name,
                'classification_type': classification_type, 
                'confidence': round(confidence, 2),
                'image_url': url_for('static', filename=f'history_images/{unique_filename}')
            }
            PREDICTION_HISTORY.insert(0, history_record)
            
            return jsonify({
                'success': True,
                'predicted_class_index': int(predicted_class_index),
                'predicted_class_name': predicted_class_name, # e.g. 'MEL'
                'classification_type': classification_type, # e.g. 'Malignant'
                'confidence': round(confidence, 2)
            })

        except Exception as e:
            print(f"Prediction error: {e}")
            return jsonify({'success': False, 'error': f'Prediction failed: {str(e)}'}), 500

    return jsonify({'success': False, 'error': 'File type not allowed. Use jpg, jpeg, or png.'}), 400

if __name__ == '__main__':
    app.run(debug=True)