import cv2
import os
import numpy as np

class FaceManager:
    def __init__(self, faces_dir="faces"):
        self.faces_dir = faces_dir
        self.known_face_encodings = []
        self.known_face_names = []
        
        # Using OpenCV's built-in LBPH Face Recognizer
        # It's less accurate than dlib but 100% stable on Windows without C++ tools.
        self.recognizer = cv2.face.LBPHFaceRecognizer_create()
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        
        self.label_map = {} # Map ID to Name
        self.load_known_faces()

    def _get_face_embedding(self, face_img):
        """Helper to prepare face for recognizer."""
        gray = cv2.cvtColor(face_img, cv2.COLOR_BGR2GRAY)
        return gray

    def load_known_faces(self):
        """Load images and train the LBPH recognizer."""
        if not os.path.exists(self.faces_dir):
            os.makedirs(self.faces_dir)
            return

        faces = []
        labels = []
        current_id = 0

        for filename in os.listdir(self.faces_dir):
            if filename.endswith((".jpg", ".png", ".jpeg")):
                name = os.path.splitext(filename)[0]
                image_path = os.path.join(self.faces_dir, filename)
                
                img = cv2.imread(image_path)
                gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
                
                # Detect face in the storage image
                detected_faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
                
                for (x, y, w, h) in detected_faces:
                    faces.append(gray[y:y+h, x:x+w])
                    labels.append(current_id)
                    self.label_map[current_id] = name
                    print(f"Loaded face for: {name}")
                
                current_id += 1

        if len(faces) > 0:
            self.recognizer.train(faces, np.array(labels))
            print("Face Recognizer trained successfully.")

    def identify_faces(self, frame):
        """Detect and identify faces using Haar Cascades + LBPH."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        face_locations = self.face_cascade.detectMultiScale(gray, 1.3, 5)

        face_names = []
        rescaled_locations = []

        for (x, y, w, h) in face_locations:
            roi_gray = gray[y:y+h, x:x+w]
            
            name = "Unknown"
            try:
                label_id, confidence = self.recognizer.predict(roi_gray)
                # Confidence: lower is better for LBPH
                if confidence < 70: 
                    name = self.label_map.get(label_id, "Unknown")
            except:
                pass

            face_names.append(name)
            # Convert from (x,y,w,h) to (top, right, bottom, left) for consistency with main script
            rescaled_locations.append((y, x+w, y+h, x))

        return rescaled_locations, face_names

    def enroll_face(self, frame, name):
        """Save a face and re-train."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        detected_faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
        
        if len(detected_faces) == 1:
            image_path = os.path.join(self.faces_dir, f"{name}.jpg")
            cv2.imwrite(image_path, frame)
            # Re-load and re-train
            self.load_known_faces()
            return True
        return False
