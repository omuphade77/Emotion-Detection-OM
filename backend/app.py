#uvicorn backend.app:app --reload
from fastapi import FastAPI, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware

import cv2
import numpy as np
from keras.models import load_model
from keras.preprocessing.image import img_to_array

# -----------------------
# FASTAPI APP
# -----------------------
app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# -----------------------
# CORRECT ML PATHS
# -----------------------
MODEL_PATH = "ML/Emotion_Detection_CNN/model.h5"
CASCADE_PATH = "ML/Emotion_Detection_CNN/haarcascade_frontalface_default.xml"

model = load_model(MODEL_PATH)
face_cascade = cv2.CascadeClassifier(CASCADE_PATH) # tells OpenCV to use the pre-trained model for face detection

EMOTIONS = [
    "Angry", "Disgust", "Fear",
    "Happy", "Neutral", "Sad", "Surprise"
]

# -----------------------
# API ENDPOINT (ML LINK 🔗)
# -----------------------
@app.post("/predict")
async def predict_emotion(file: UploadFile = File(...)):
    image_bytes = await file.read() # read image as bytes

    # bytes → image
    np_img = np.frombuffer(image_bytes, np.uint8) # convert bytes to numpy array
    img = cv2.imdecode(np_img, cv2.IMREAD_COLOR) # decode numpy array to image

    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY) # convert image to grayscale
    faces = face_cascade.detectMultiScale(gray) # detect faces in the image

    if len(faces) == 0:
        return {"emotion": "No Face Detected"}

    x, y, w, h = faces[0] # consider only the first detected face
    face = gray[y:y+h, x:x+w] # extract the face region
    face = cv2.resize(face, (48, 48)) # resize to 48x48 pixels

    face = face.astype("float") / 255.0 # normalize pixel values
    face = img_to_array(face) # convert to array
    face = np.expand_dims(face, axis=0) # add batch dimension

    prediction = model.predict(face) # predict emotion
    emotion = EMOTIONS[np.argmax(prediction)] # get the emotion label

    return {"emotion": emotion} 
