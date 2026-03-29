import os
import cv2
import numpy as np
import pandas as pd
from tqdm import tqdm
import matplotlib.pyplot as plt

# ---- 1️⃣ Paths ----
metadata_path = r"C:\Users\TIH28\HAM10000\HAM10000_metadata.csv"
img_dir_1 = r"C:\Users\TIH28\HAM10000\HAM10000_images_part_1"
img_dir_2 = r"C:\Users\TIH28\HAM10000\HAM10000_images_part_2"

# ---- 2️⃣ Load metadata ----
metadata = pd.read_csv(metadata_path)
print("✅ Metadata loaded successfully")
print(metadata.head())

# ---- 3️⃣ Prepare image data ----
IMG_SIZE = 128
img_data = []
labels = []

print(f"Total images found: {len(metadata)}")

for index, row in tqdm(metadata.iterrows(), total=len(metadata)):
    img_name = row['image_id'] + ".jpg"

    # Check both folders
    img_path = os.path.join(img_dir_1, img_name)
    if not os.path.exists(img_path):
        img_path = os.path.join(img_dir_2, img_name)

    # Skip if file still not found
    if not os.path.exists(img_path):
        print(f"⚠️ Skipped missing file: {img_name}")
        continue

    # Load image
    img = cv2.imread(img_path)
    if img is None:
        print(f"⚠️ Skipped unreadable image: {img_name}")
        continue

    img = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    img = cv2.resize(img, (IMG_SIZE, IMG_SIZE))

    img_data.append(img)
    labels.append(row['dx'])

# ---- 4️⃣ Convert to numpy arrays ----
X = np.array(img_data, dtype='float32') / 255.0
y = np.array(labels)

print(f"\n✅ Image array shape: {X.shape}")
print(f"✅ Label array length: {len(y)}")
np.save("X.npy", X)
np.save("y.npy", y)
