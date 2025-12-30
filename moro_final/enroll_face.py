import cv2
import os
import sys
import time

# Add src to path
sys.path.append(os.path.join(os.getcwd(), 'src'))
from face_manager import FaceManager
from audio_monitor import AudioMonitor

def enroll():
    # 1. Initialize Modules
    print("Initializing voice and vision for enrollment...")
    audio = AudioMonitor()
    manager = FaceManager()
    cap = cv2.VideoCapture(0)
    
    # 2. Voice Turn: Ask for Name
    audio.speak("Welcome to enrollment. What is your name?")
    print("Listening for name...")
    name, lang = audio._record_and_transcribe(seconds=4)
    
    if not name or name.strip() == "":
        name = "Guest_" + str(int(time.time()))
        print(f"No name detected, using default: {name}")
    else:
        name = name.replace(".", "").strip()
        print(f"Enrolling: {name}")
    
    audio.speak(f"Okay {name}. Please look at the camera to capture your face.")
    
    # 3. Vision Turn: Capture Face with Feedback
    print("Press 's' to save photo, 'q' to quit.")
    while True:
        ret, frame = cap.read()
        if not ret: break
        
        # Identification for box color
        face_locations, face_names = manager.identify_faces(frame)
        
        display_frame = frame.copy()
        for (top, right, bottom, left), detected_name in zip(face_locations, face_names):
            # Red for Unknown, Green for already known
            color = (0, 255, 0) if detected_name != "Unknown" else (0, 0, 255)
            cv2.rectangle(display_frame, (left, top), (right, bottom), color, 2)
            cv2.putText(display_frame, detected_name, (left, top - 10), 
                        cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)

        cv2.imshow(f"Enrollment - {name}", display_frame)
        
        key = cv2.waitKey(1)
        if key & 0xFF == ord('s'):
            success = manager.enroll_face(frame, name)
            if success:
                audio.speak(f"Success. {name} has been added to the system.")
                print(f"Successfully enrolled {name}")
                break
            else:
                print("Error: Face not clear. Please try again.")
        elif key & 0xFF == ord('q'):
            break
            
    cap.release()
    cv2.destroyAllWindows()
    audio.stop()

if __name__ == "__main__":
    enroll()
