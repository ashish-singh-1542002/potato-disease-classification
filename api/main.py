from fastapi import FastAPI, UploadFile, File
import numpy as np
from io import BytesIO
from PIL import Image
import tensorflow as tf
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],  # frontend URL
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
# ===============================
# LOAD MODEL (.keras format)
# ===============================
MODEL = tf.keras.models.load_model("../saved_models/model_1.keras")

CLASS_NAMES = [
    "Early Blight",
    "Late Blight",
    "Healthy"
]

@app.get("/ping")
async def ping():
    return {"message": "Hello, I am alive ✅"}

def read_file_as_image(data):
    image = Image.open(BytesIO(data))
    image = image.convert("RGB")
    image = image.resize((256, 256))  # model input size
    return np.array(image)

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    data = await file.read()

    image = read_file_as_image(data)

    img = image / 255.0
    img = np.expand_dims(img, axis=0)

    preds = MODEL.predict(img)

    idx = int(np.argmax(preds[0]))
    conf = float(np.max(preds[0]))

    return {
        "filename": file.filename,
        "predicted_class": CLASS_NAMES[idx],
        "confidence": round(conf * 100, 2),
        "message": "Prediction successful ✅"
    }
