from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import numpy as np
from tensorflow.keras.models import load_model
from tensorflow.keras.preprocessing import image
from PIL import Image
import io

app = FastAPI()

# Allow the React frontend to make requests
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# 1. Load your Kaggle model into the server's memory
model = load_model('cifake_vgg16_finetuned.h5')

# 2. Create an endpoint that listens for image uploads
@app.post("/predict/")
async def predict(file: UploadFile = File(...)):
    # Read the incoming image
    contents = await file.read()
    img = Image.open(io.BytesIO(contents)).convert('RGB')
    
    # Resize to match VGG16's expected input (usually 224x224 or 32x32 for CIFAKE)
    img = img.resize((128, 128)) 
    
    # Convert to array and normalize (ensure this matches how you trained it!)
    img_array = image.img_to_array(img) / 255.0 
    img_array = np.expand_dims(img_array, axis=0)
    
    # Run the prediction
    prediction = model.predict(img_array)
    confidence = float(prediction[0][0])
    
    # Assuming standard binary crossentropy (0 = Real, 1 = Fake)
    is_fake = confidence > 0.5 
    
    return {
        "result": "AI-Generated" if is_fake else "Real Photograph",
        "confidence": confidence
    }