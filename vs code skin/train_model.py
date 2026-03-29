import numpy as np
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import LabelEncoder
from tensorflow.keras.utils import to_categorical
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout
from tensorflow.keras.optimizers import Adam
import joblib

# ---- Load preprocessed data from previous step ----
X = np.load("X.npy")
y = np.load("y.npy")

# ---- Encode labels ----
le = LabelEncoder()
y = le.fit_transform(y)
y = to_categorical(y)

# Save label encoder for later use
joblib.dump(le, "label_encoder.pkl")

# ---- Split dataset ----
X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
print("✅ Data split done")
print(f"Training samples: {len(X_train)}, Testing samples: {len(X_test)}")

# ---- CNN model ----
model = Sequential([
    Conv2D(32, (3,3), activation='relu', input_shape=(128,128,3)),
    MaxPooling2D(2,2),
    
    Conv2D(64, (3,3), activation='relu'),
    MaxPooling2D(2,2),
    
    Conv2D(128, (3,3), activation='relu'),
    MaxPooling2D(2,2),
    
    Flatten(),
    Dense(128, activation='relu'),
    Dropout(0.5),
    Dense(y.shape[1], activation='softmax')
])

# ---- Compile model ----
model.compile(optimizer=Adam(learning_rate=0.0001),
              loss='categorical_crossentropy',
              metrics=['accuracy'])

# ---- Train model ----
history = model.fit(X_train, y_train,
                    epochs=10,
                    validation_data=(X_test, y_test),
                    batch_size=32)

# ---- Save model ----
model.save("skin_disease_cnn.h5")
print("✅ Model trained and saved successfully!")
