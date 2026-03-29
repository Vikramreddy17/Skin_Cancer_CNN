<div align="center">
  <img src="https://img.icons8.com/color/96/000000/cancer-ribbon.png" alt="Cancer Ribbon Icon"/>
  <h1>Skin Cancer Detection via CNN</h1>
  <p>A Deep Learning Final Year Project aimed at early detection and classification of Malignant and Benign skin lesions using Convolutional Neural Networks.</p>

  <!-- Badges -->
  <p>
    <img src="https://img.shields.io/badge/Python-3776AB?style=for-the-badge&logo=python&logoColor=white" alt="Python" />
    <img src="https://img.shields.io/badge/Keras-D00000?style=for-the-badge&logo=Keras&logoColor=white" alt="Keras" />
    <img src="https://img.shields.io/badge/Flask-000000?style=for-the-badge&logo=flask&logoColor=white" alt="Flask" />
    <img src="https://img.shields.io/badge/Machine%20Learning-F7931E?style=for-the-badge&logo=scikit-learn&logoColor=white" alt="Machine Learning" />
  </p>
</div>

---

## 📖 About The Project

Skin cancer is one of the most common types of cancer, but early detection significantly increases the chances of successful treatment. This project is my **final year college submission**, consisting of a robust web-based diagnostic tool powered by a deep learning **Convolutional Neural Network (CNN)**.

The system allows users or medical professionals to upload dermoscopy images. The built-in AI model processes the image and predicts whether the skin lesion is **Malignant** or **Benign**, classifying it into one of 7 categorized diseases:
- *Actinic Keratoses (akiec)*
- *Basal Cell Carcinoma (bcc)*
- *Benign Keratosis-like lesions (bkl)*
- *Dermatofibroma (df)*
- *Melanoma (mel)*
- *Melanocytic Nevi / Moles (nv)*
- *Vascular lesions (vasc)*

## ✨ Key Features
- **🩺 Automated Classification:** Real-time ML-powered detection with a confidence score.
- **🖼️ Image Preprocessing:** Automatic image validation, resizing (to 128x128), and normalization for precise model ingestion.
- **🌐 Interactive Web UI:** Modern, user-friendly interface powered by Flask.
- **📜 History Log:** A dynamic tracking system for past predictions and uploaded scans.

## 🗂️ Included Documents
This repository contains the complete package for my final year project submission:
- **`Abstract bb1.pdf`**: The official abstract summarizing the problem statement, methodology, and outcome of the research.
- **`Vikram report.docx`**: The comprehensive final year project report detailing the network architecture, literature review, training data (HAM10000 / ISIC), and results.
- **`vs code skin/`**: The complete source code including the trained model (`.h5`), Python scripts, and UI templates.

## 🛠️ Technology Stack
* **Deep Learning Framework:** Keras & TensorFlow
* **Web Framework:** Flask
* **Language:** Python
* **Data Processing:** NumPy & PIL
* **Model Persistance:** Joblib

## 🚀 Getting Started

Follow these steps to run the project locally on your machine.

### Prerequisites
Make sure you have Python installed. You can install the required dependencies using the command below:
```bash
cd "vs code skin"
pip install -r requirements.txt
```

### Running the Application
To start the Flask backend server, run the following command:
```bash
cd "vs code skin"
python app.py
```
The server will start on `http://127.0.0.1:5000/`. Open this URL in any browser to access the application.

## 🤝 Contributor
* **Vikram Reddy** - Final Year Undergraduate Project
