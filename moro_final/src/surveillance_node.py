import cv2
import threading
import time
import numpy as np
from face_manager import FaceManager
from detector import ObjectDetector
from hazard import HazardDetector
from audio_monitor import AudioMonitor
import server

class SurveillanceNode:
    def __init__(self):
        print("Initializing Surveillance Modules...")
        self.face_manager = FaceManager()
        self.object_detector = ObjectDetector()
        self.hazard_detector = HazardDetector()
        self.audio_monitor = AudioMonitor()
        
        self.cap = cv2.VideoCapture(0)
        self.running = True
        
        # Track if we are currently talking to someone
        self.conversation_lock = False
        self.notified_unknown_ids = set()
        
        # DB Initialization
        self._init_db()

    def _init_db(self):
        import sqlite3
        self.db_path = "logs/surveillance.db"
        conn = sqlite3.connect(self.db_path)
        cursor = conn.cursor()
        cursor.execute('''
            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                type TEXT,
                message TEXT,
                timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
                snapshot_path TEXT,
                priority INTEGER
            )
        ''')
        conn.commit()
        conn.close()

    def run(self):
        print("Starting Surveillance Node loop...")
        
        # Start Server in background
        server_thread = threading.Thread(target=server.run_server, daemon=True)
        server_thread.start()
        
        while self.running:
            ret, frame = self.cap.read()
            if not ret:
                break

            # 1. HAZARD DETECTION
            fire, fire_box = self.hazard_detector.detect_fire(frame)
            smoke = self.hazard_detector.detect_smoke(frame)
            server.system_state['hazard_detected'] = fire or smoke
            
            if fire and fire_box:
                self._add_alert("FIRE", "Fire detected in camera!", priority=True, frame=frame)
                cv2.rectangle(frame, (fire_box[0], fire_box[1]), (fire_box[2], fire_box[3]), (0, 0, 255), 3)
                cv2.putText(frame, "!!! FIRE !!!", (fire_box[0], fire_box[1]-10), 
                            cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 3)

            # 2. OBJECT & PERSON DETECTION (YOLO)
            detections, total_v, current_p = self.object_detector.detect_and_track(frame)
            server.system_state['total_visitors'] = total_v
            server.system_state['current_people'] = current_p
            
            objs_list = []
            weapon_detected = False
            for d in detections:
                objs_list.append(d['class'])
                x1, y1, x2, y2 = d['bbox']
                color = (255, 0, 0) # Blue for general objects
                
                if d['is_danger']:
                    color = (0, 0, 255) # Red
                    weapon_detected = True
                    self._add_alert("VIOLENCE", f"Weapon ({d['class']}) detected!", priority=True, frame=frame)
                    cv2.putText(frame, "WEAPON DETECTED", (x1, y1-30), 
                                cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0,0,255), 2)
                
                cv2.rectangle(frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(frame, d['class'], (x1, y1-10), 
                            cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
            
            if self.audio_monitor.emergency_detected:
                self._add_alert("AUDIO_DISTRESS", "Distress signal/Help shouted!", priority=True, frame=frame)
                self.audio_monitor.emergency_detected = False

            server.system_state['objects_in_scene'] = list(set(objs_list))
            server.system_state['violence_detected'] = weapon_detected or self.audio_monitor.emergency_detected
            server.system_state['audio_status'] = self.audio_monitor.status

            # 3. FACE RECOGNITION (Only if people are present)
            if current_p > 0:
                face_locs, face_names = self.face_manager.identify_faces(frame)
                server.system_state['active_faces'] = face_names
                
                for (top, right, bottom, left), name in zip(face_locs, face_names):
                    color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
                    cv2.rectangle(frame, (left, top), (right, bottom), color, 2)
                    cv2.putText(frame, name, (left, top-10), cv2.FONT_HERSHEY_SIMPLEX, 0.75, color, 2)
                    
                    # 4. START CONVERSATION if Unknown
                    if name == "Unknown" and not self.conversation_lock:
                        self.conversation_lock = True
                        # Pass current frame to handle_unknown for snapshot
                        threading.Thread(target=self._handle_unknown_person, args=(frame.copy(),)).start()

            # 5. SEND FRAME TO SERVER
            _, buffer = cv2.imencode('.jpg', frame)
            with server.frame_lock:
                server.latest_frame = buffer.tobytes()

            if cv2.waitKey(1) & 0xFF == ord('q'):
                break

        self.cap.release()
        self.audio_monitor.stop()

    def _add_alert(self, alert_item, msg, priority=False, frame=None):
        """Add to dashboard alert list and SQLite DB."""
        import sqlite3
        current_time = time.strftime("%Y-%m-%d %H:%M:%S")
        
        # Check for spam (don't log same thing every second)
        for existing in server.system_state['alerts'][:2]:
            if existing['type'] == alert_item and (priority == existing.get('priority')):
                return 

        snapshot_path = None
        if frame is not None:
            filename = f"snapshots/{alert_item.lower()}_{int(time.time())}.jpg"
            cv2.imwrite(filename, frame)
            snapshot_path = filename

        # 1. Update In-Memory
        alert_data = {
            "type": alert_item,
            "message": msg,
            "time": current_time,
            "priority": priority,
            "snapshot": snapshot_path
        }
        server.system_state['alerts'].insert(0, alert_data)
        server.system_state['alerts'] = server.system_state['alerts'][:10]

        # 2. Update Database
        try:
            conn = sqlite3.connect(self.db_path)
            cursor = conn.cursor()
            cursor.execute('''
                INSERT INTO events (type, message, timestamp, snapshot_path, priority)
                VALUES (?, ?, ?, ?, ?)
            ''', (alert_item, msg, current_time, snapshot_path, 1 if priority else 0))
            conn.commit()
            conn.close()
        except Exception as e:
            print(f"DB Error: {e}")

    def _handle_unknown_person(self, frame):
        """Threaded handler with snapshot and DB logging (Multi-turn)."""
        # 1. Capture the visual detection immediately
        self._add_alert("UNKNOWN_PERSON", "Unknown individual detected. Starting inquiry.", priority=False, frame=frame)
        
        # 2. Run the multi-turn conversation
        data = self.audio_monitor.start_conversation()
        
        name = data['name'].strip() if data['name'].strip() else "[Name Unknown]"
        purpose = data['purpose'].strip() if data['purpose'].strip() else "[Purpose Not Stated]"
        lang = data['lang']

        # 3. Log the structured information
        log_msg = f"Inquiry Complete - Name: {name} | Purpose: {purpose} | Lang: {lang}"
        
        print(f"DEBUG: Storing Guest Info in DB: {log_msg}")
        self._add_alert("GUEST_INFO", log_msg, priority=False)
            
        time.sleep(15) # Longer cooldown after full conversation
        self.conversation_lock = False

if __name__ == "__main__":
    node = SurveillanceNode()
    node.run()
