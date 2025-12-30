import cv2
import os
import numpy as np
import base64
import json
from datetime import datetime

class FaceManager:
    def __init__(self, faces_dir="faces"):
        self.faces_dir = faces_dir
        self.known_face_encodings = []
        self.known_face_names = []
        self.face_metadata = {}  # Store metadata like role, enrollment date
        
        # Using OpenCV's built-in LBPH Face Recognizer
        self.recognizer = cv2.face.LBPHFaceRecognizer_create()
        self.face_cascade = cv2.CascadeClassifier(cv2.data.haarcascades + 'haarcascade_frontalface_default.xml')
        
        self.label_map = {}  # Map ID to Name
        self.metadata_file = os.path.join(faces_dir, "metadata.json")
        self._load_metadata()
        self.load_known_faces()

    def _load_metadata(self):
        """Load face metadata from JSON file."""
        if os.path.exists(self.metadata_file):
            try:
                with open(self.metadata_file, 'r') as f:
                    self.face_metadata = json.load(f)
            except:
                self.face_metadata = {}
        else:
            self.face_metadata = {}

    def _save_metadata(self):
        """Save face metadata to JSON file."""
        os.makedirs(self.faces_dir, exist_ok=True)
        with open(self.metadata_file, 'w') as f:
            json.dump(self.face_metadata, f, indent=2)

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
        self.label_map = {}

        for filename in os.listdir(self.faces_dir):
            if filename.endswith((".jpg", ".png", ".jpeg")):
                name = os.path.splitext(filename)[0]
                image_path = os.path.join(self.faces_dir, filename)
                
                img = cv2.imread(image_path)
                if img is None:
                    continue
                    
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
        face_roles = []
        rescaled_locations = []

        for (x, y, w, h) in face_locations:
            roi_gray = gray[y:y+h, x:x+w]
            
            name = "Unknown"
            role = "Unknown"
            try:
                label_id, confidence = self.recognizer.predict(roi_gray)
                # Confidence: lower is better for LBPH
                if confidence < 70: 
                    name = self.label_map.get(label_id, "Unknown")
                    role = self.face_metadata.get(name, {}).get("role", "Guest")
            except:
                pass

            face_names.append(name)
            face_roles.append(role)
            # Convert from (x,y,w,h) to (top, right, bottom, left) for consistency
            rescaled_locations.append((y, x+w, y+h, x))

        return rescaled_locations, face_names, face_roles

    def enroll_face_from_base64(self, base64_image, name, role="Guest"):
        """Enroll a face from base64 encoded image (from web)."""
        try:
            # Decode base64 image
            if ',' in base64_image:
                base64_image = base64_image.split(',')[1]
            
            image_data = base64.b64decode(base64_image)
            np_arr = np.frombuffer(image_data, np.uint8)
            frame = cv2.imdecode(np_arr, cv2.IMREAD_COLOR)
            
            if frame is None:
                return {"success": False, "error": "Could not decode image"}
            
            # Detect face
            gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
            detected_faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
            
            if len(detected_faces) == 0:
                return {"success": False, "error": "No face detected in the image"}
            
            if len(detected_faces) > 1:
                return {"success": False, "error": "Multiple faces detected. Please use an image with only one face."}
            
            # Save image
            safe_name = "".join(c for c in name if c.isalnum() or c in (' ', '-', '_')).strip()
            image_path = os.path.join(self.faces_dir, f"{safe_name}.jpg")
            cv2.imwrite(image_path, frame)
            
            # Save metadata
            self.face_metadata[safe_name] = {
                "role": role,
                "enrolled_at": datetime.now().isoformat(),
                "original_name": name
            }
            self._save_metadata()
            
            # Re-train recognizer
            self.load_known_faces()
            
            return {"success": True, "name": safe_name, "role": role}
            
        except Exception as e:
            return {"success": False, "error": str(e)}

    def enroll_face(self, frame, name, role="Guest"):
        """Save a face and re-train."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        detected_faces = self.face_cascade.detectMultiScale(gray, 1.3, 5)
        
        if len(detected_faces) == 1:
            safe_name = "".join(c for c in name if c.isalnum() or c in (' ', '-', '_')).strip()
            image_path = os.path.join(self.faces_dir, f"{safe_name}.jpg")
            cv2.imwrite(image_path, frame)
            
            # Save metadata
            self.face_metadata[safe_name] = {
                "role": role,
                "enrolled_at": datetime.now().isoformat(),
                "original_name": name
            }
            self._save_metadata()
            
            # Re-load and re-train
            self.load_known_faces()
            return True
        return False

    def get_enrolled_faces(self):
        """Get list of all enrolled faces with metadata."""
        enrolled = []
        for filename in os.listdir(self.faces_dir):
            if filename.endswith((".jpg", ".png", ".jpeg")):
                name = os.path.splitext(filename)[0]
                metadata = self.face_metadata.get(name, {})
                
                # Get thumbnail as base64
                image_path = os.path.join(self.faces_dir, filename)
                img = cv2.imread(image_path)
                if img is not None:
                    # Resize for thumbnail
                    thumbnail = cv2.resize(img, (100, 100))
                    _, buffer = cv2.imencode('.jpg', thumbnail)
                    thumbnail_b64 = base64.b64encode(buffer).decode('utf-8')
                else:
                    thumbnail_b64 = ""
                
                enrolled.append({
                    "name": name,
                    "role": metadata.get("role", "Guest"),
                    "enrolled_at": metadata.get("enrolled_at", "Unknown"),
                    "thumbnail": f"data:image/jpeg;base64,{thumbnail_b64}"
                })
        
        return enrolled

    def delete_face(self, name):
        """Delete an enrolled face."""
        try:
            # Find and delete the image file
            for ext in ['.jpg', '.png', '.jpeg']:
                image_path = os.path.join(self.faces_dir, f"{name}{ext}")
                if os.path.exists(image_path):
                    os.remove(image_path)
                    break
            
            # Remove from metadata
            if name in self.face_metadata:
                del self.face_metadata[name]
                self._save_metadata()
            
            # Re-train
            self.load_known_faces()
            return {"success": True}
        except Exception as e:
            return {"success": False, "error": str(e)}
