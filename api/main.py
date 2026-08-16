from fastapi import FastAPI, File, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import numpy as np
from PIL import Image
from io import BytesIO
import tensorflow as tf
import os

app = FastAPI()

app.add_middleware(
    CORSMiddleware ,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

CURRENT_DIR = os.path.dirname(os.path.abspath(__file__))
MODEL_PATH = os.path.abspath(os.path.join(CURRENT_DIR, "../crop_disease_model.keras"))
model = tf.keras.models.load_model(MODEL_PATH)


class_name = ['Pepper__bell___Bacterial_spot',
 'Pepper__bell___healthy',
 'Potato___Early_blight',
 'Potato___Late_blight',
 'Potato___healthy',
 'Tomato_Bacterial_spot',
 'Tomato_Early_blight',
 'Tomato_Late_blight',
 'Tomato_Leaf_Mold',
 'Tomato_Septoria_leaf_spot',
 'Tomato_Spider_mites_Two_spotted_spider_mite',
 'Tomato__Target_Spot',
 'Tomato__Tomato_YellowLeaf__Curl_Virus',
 'Tomato__Tomato_mosaic_virus',
 'Tomato_healthy']

@app.get("/ping")
async def ping():
    return "hello, i am alive "
def read_file_as_image(data) -> np.ndarray:
    image = np.array(Image.open(BytesIO(data)))
    return image

@app.post("/predict")
async def predict(file: UploadFile = File(...)):
    print("File received!")
    print("Filename:", file.filename)
    print("Content type:", file.content_type)

    contents = await file.read()
    print("File size:", len(contents), "bytes")

    image = read_file_as_image(contents)

    print("Image shape:", image.shape)

    img_batch = np.expand_dims(image, axis=0)
    predictions = model.predict(img_batch)

    predicted_class = class_name[np.argmax(predictions[0])]
    confidence = np.max(predictions[0])


    return {
        "class": predicted_class,
        "confidence": float(confidence)
    }

if __name__ == "__main__":
    port = int(os.environ.get("PORT", 8000))
    uvicorn.run(app, host="0.0.0.0", port=port)