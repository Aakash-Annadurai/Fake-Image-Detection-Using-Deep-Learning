# Fake Image Detection Using Deep Learning

A full-stack web application that detects whether an image is a **real photograph** or **AI-generated** using a fine-tuned VGG16 convolutional neural network. The system provides a confidence score alongside every prediction, giving users a clear and quantitative assessment of image authenticity.

---

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Tech Stack](#tech-stack)
- [Dataset](#dataset)
- [Model Details](#model-details)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)
- [License](#license)

---

## Overview

With the rapid advancement of generative AI, distinguishing real images from synthetic ones has become increasingly difficult. This project addresses that challenge by combining a deep learning classifier with a modern web interface:

- **Backend**: A FastAPI server loads a pre-trained VGG16 model and exposes a REST endpoint for image classification.
- **Frontend**: A React application provides a drag-and-drop interface where users upload an image and receive an instant verdict with a visual confidence gauge.

The model was trained on the CIFAKE dataset and achieves strong binary classification performance between real and AI-generated images.

---

## Architecture

```
                    +------------------+
                    |   React Frontend |
                    |  (Vite + React)  |
                    |  localhost:5173   |
                    +--------+---------+
                             |
                        POST /predict/
                      (multipart/form-data)
                             |
                    +--------v---------+
                    |  FastAPI Backend  |
                    |  (Uvicorn ASGI)   |
                    |  localhost:8000   |
                    +--------+---------+
                             |
                    +--------v---------+
                    |   VGG16 Model    |
                    |  (TensorFlow /   |
                    |   Keras .h5)     |
                    +------------------+
```

The frontend sends the uploaded image as a `multipart/form-data` POST request to the backend. The backend preprocesses the image, runs inference through the VGG16 model, and returns a JSON response containing the prediction label and confidence score.

---

## Tech Stack

| Layer      | Technology                          |
|------------|-------------------------------------|
| Frontend   | React 18, Vite 5, Vanilla CSS       |
| Backend    | Python 3.11, FastAPI, Uvicorn        |
| ML / DL    | TensorFlow 2.x, Keras, VGG16        |
| Dataset    | CIFAKE (Real and AI-Generated Images)|
| Image I/O  | Pillow, NumPy                        |

---

## Dataset

This project uses the **CIFAKE** dataset available on Kaggle:

**CIFAKE: Real and AI-Generated Synthetic Images**
https://www.kaggle.com/datasets/birdy654/cifake-real-and-ai-generated-synthetic-images

The dataset contains two classes:
- **REAL** -- Authentic photographs sourced from CIFAR-10.
- **FAKE** -- Synthetic images generated using equivalent class prompts via a diffusion-based model.

Training and test splits are provided in the dataset.

---

## Model Details

### Base Architecture

The model uses **VGG16** pre-trained on ImageNet as a feature extractor. The original classification head is removed and replaced with custom dense layers for binary classification.

### Custom Classification Head

```
VGG16 (frozen, no top)
  -> Flatten
  -> Dense(512, relu)
  -> Dropout(0.3)
  -> Dense(64, relu)
  -> Dense(2, softmax)
```

### Training Configuration

| Parameter       | Value                     |
|-----------------|---------------------------|
| Input size      | 128 x 128 x 3             |
| Optimizer       | Adam                       |
| Loss function   | Categorical Crossentropy   |
| Batch size      | 32                         |
| Validation split| 20%                        |
| Early stopping  | Monitored on val_loss      |
| Normalization   | Pixel values scaled to [0, 1] |

### Inference

At inference time, the uploaded image is resized to 128x128, normalized to [0, 1], and passed through the model. The output neuron's activation is compared against a 0.5 threshold:
- **<= 0.5** -- classified as **Real Photograph**
- **> 0.5** -- classified as **AI-Generated**

The raw activation value is returned as the confidence score.

---

## Project Structure

```
Fake-Image-Detection/
|
|-- main.py                          # FastAPI backend server
|-- cifake_vgg16_finetuned.h5        # Trained model weights (not in repo)
|-- fake-image-detection.ipynb       # Jupyter notebook (training pipeline)
|-- .gitignore
|-- README.md
|
|-- frontend/                        # React application
|   |-- index.html                   # HTML entry point
|   |-- package.json                 # Node dependencies
|   |-- vite.config.js               # Vite configuration
|   |-- src/
|   |   |-- main.jsx                 # React entry point
|   |   |-- App.jsx                  # Main application component
|   |   |-- App.css                  # Component styles
|   |   |-- index.css                # Global design system
|   |   |-- components/
|   |   |   |-- DropZone.jsx         # Drag-and-drop file upload
|   |   |   |-- ImagePreview.jsx     # Uploaded image thumbnail
|   |   |   |-- ResultCard.jsx       # Prediction result display
```

---

## Getting Started

### Prerequisites

- Python 3.11 or later
- Node.js 18 or later
- npm

### 1. Clone the Repository

```bash
git clone https://github.com/Aakash-Annadurai/Fake-Image-Detection-Using-Deep-Learning.git
cd Fake-Image-Detection-Using-Deep-Learning
```

### 2. Set Up the Backend

Create and activate a virtual environment, then install the Python dependencies:

```bash
python -m venv venv

# Windows
.\venv\Scripts\activate

# macOS / Linux
source venv/bin/activate

pip install tensorflow fastapi uvicorn[standard] pillow python-multipart
```

### 3. Download the Model

The trained model file (`cifake_vgg16_finetuned.h5`) is not included in the repository due to its size (~110 MB). You have two options:

- **Option A**: Train the model yourself by running the `fake-image-detection.ipynb` notebook on Kaggle with the CIFAKE dataset.
- **Option B**: If you already have the `.h5` file, place it in the project root directory.

### 4. Start the Backend Server

```bash
uvicorn main:app --reload
```

The API will be available at `http://127.0.0.1:8000`. You can verify it by visiting `http://127.0.0.1:8000/docs` for the interactive Swagger documentation.

### 5. Set Up the Frontend

In a separate terminal:

```bash
cd frontend
npm install
npm run dev
```

The React app will be available at `http://localhost:5173`.

### 6. Use the Application

1. Open `http://localhost:5173` in your browser.
2. Drag and drop an image onto the upload zone, or click to browse for a file.
3. Click the "Analyze Image" button.
4. View the prediction result and confidence gauge.

---

## API Reference

### POST /predict/

Accepts an image file and returns a classification result.

**Request**

- Method: `POST`
- Content-Type: `multipart/form-data`
- Body: `file` (image file -- JPEG, PNG, WebP, or GIF)

**Response**

```json
{
  "result": "Real Photograph",
  "confidence": 0.2499
}
```

| Field        | Type   | Description                                      |
|--------------|--------|--------------------------------------------------|
| `result`     | string | Either `"Real Photograph"` or `"AI-Generated"`   |
| `confidence` | float  | Model's raw output activation (0.0 to 1.0)       |

**Example using cURL**

```bash
curl -X POST http://127.0.0.1:8000/predict/ \
  -F "file=@path/to/your/image.jpg"
```

---

## Screenshots

*Screenshots will be added here.*

---

## License

This project is intended for educational and research purposes.
