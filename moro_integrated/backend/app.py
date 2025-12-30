from flask import Flask, Response, jsonify, request, send_from_directory
from flask_cors import CORS
import threading
import time
import os
import sqlite3
import json
from datetime import datetime, timedelta
import cv2
import base64
import sys

# Add src to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'src'))

from src.face_manager import FaceManager
from src.pet_manager import PetManager
from src.detector import ObjectDetector
from src.hazard import HazardDetector

app = Flask(__name__, static_folder='../frontend/dist', static_url_path='')
CORS(app, resources={r"/api/*": {"origins": "*"}})

# ============================================
# GLOBAL STATE
# ============================================

system_state = {
    "current_people": 0,
    "total_visitors": 0,
    "last_alert": "None",
    "hazard_detected": False,
    "violence_detected": False,
    "objects_in_scene": [],
    "active_faces": [],
    "face_roles": [],
    "pets_detected": [],
    "alerts": [],
    "audio_status": "Idle",
    "active_models": {
        "MODEL_1_SECURITY": True,
        "MODEL_2_THREAT": False,
        "MODEL_3_DASHCAM": False,
        "MODEL_4_ANALYTICS": False,
        "MODEL_5_ASSETS": False
    },
    "siren_active": False,
    "camera_active": False
}

latest_frame = None
frame_lock = threading.Lock()
db_path = "logs/surveillance.db"

# Initialize managers
face_manager = FaceManager(faces_dir="faces")
pet_manager = PetManager(pets_dir="pets")
object_detector = None
hazard_detector = None
camera = None
camera_thread = None
running = False

# ============================================
# DATABASE SETUP
# ============================================

def init_db():
    """Initialize SQLite database with all required tables."""
    os.makedirs("logs", exist_ok=True)
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    # Events table (alerts, detections)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS events (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            type TEXT,
            message TEXT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            snapshot_path TEXT,
            priority INTEGER,
            model TEXT
        )
    ''')
    
    # Visitors table (entry/exit tracking)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS visitors (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            role TEXT,
            status TEXT,
            entry_time DATETIME,
            exit_time DATETIME,
            date TEXT
        )
    ''')
    
    # Staff attendance table
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            check_in DATETIME,
            check_out DATETIME,
            date TEXT,
            total_hours REAL
        )
    ''')
    
    # Trips table (for dashcam)
    cursor.execute('''
        CREATE TABLE IF NOT EXISTS trips (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            start_time DATETIME,
            end_time DATETIME,
            distance_km REAL,
            safety_score INTEGER,
            incidents TEXT
        )
    ''')
    
    conn.commit()
    conn.close()

init_db()

# ============================================
# CAMERA & DETECTION LOOP
# ============================================

def camera_loop():
    """Main camera processing loop."""
    global latest_frame, running, camera, object_detector, hazard_detector
    
    print("Starting camera loop...")
    camera = cv2.VideoCapture(0)
    
    if not camera.isOpened():
        print("Error: Could not open camera")
        system_state["camera_active"] = False
        return
    
    system_state["camera_active"] = True
    object_detector = ObjectDetector()
    hazard_detector = HazardDetector()
    
    while running:
        ret, frame = camera.read()
        if not ret:
            time.sleep(0.1)
            continue
        
        processed_frame = frame.copy()
        
        # Model 1 & 4: Face Recognition
        if system_state["active_models"]["MODEL_1_SECURITY"] or system_state["active_models"]["MODEL_4_ANALYTICS"]:
            face_locs, face_names, face_roles = face_manager.identify_faces(frame)
            system_state["active_faces"] = face_names
            system_state["face_roles"] = face_roles
            
            for (top, right, bottom, left), name, role in zip(face_locs, face_names, face_roles):
                color = (0, 255, 0) if name != "Unknown" else (0, 0, 255)
                cv2.rectangle(processed_frame, (left, top), (right, bottom), color, 2)
                label = f"{name} ({role})" if name != "Unknown" else "UNKNOWN"
                cv2.putText(processed_frame, label, (left, top-10), cv2.FONT_HERSHEY_SIMPLEX, 0.6, color, 2)
                
                # Log unknown detections
                if name == "Unknown":
                    add_alert("UNKNOWN_PERSON", "Unknown person detected", priority=True, model="SECURITY")
        
        # Model 2: Threat Detection
        if system_state["active_models"]["MODEL_2_THREAT"]:
            fire, fire_box = hazard_detector.detect_fire(frame)
            smoke = hazard_detector.detect_smoke(frame)
            system_state["hazard_detected"] = fire or smoke
            
            if fire and fire_box:
                add_alert("FIRE", "Fire detected!", priority=True, model="THREAT")
                cv2.rectangle(processed_frame, (fire_box[0], fire_box[1]), (fire_box[2], fire_box[3]), (0, 0, 255), 3)
                cv2.putText(processed_frame, "!!! FIRE !!!", (fire_box[0], fire_box[1]-10), 
                            cv2.FONT_HERSHEY_SIMPLEX, 1, (0, 0, 255), 3)
            
            if smoke:
                add_alert("SMOKE", "Smoke detected!", priority=True, model="THREAT")
        
        # Model 5: Object/Asset Detection
        if system_state["active_models"]["MODEL_5_ASSETS"]:
            detections, total_v, current_p, pets = object_detector.detect_and_track(frame)
            system_state["total_visitors"] = total_v
            system_state["current_people"] = current_p
            system_state["pets_detected"] = pets
            system_state["objects_in_scene"] = list(set([d['class'] for d in detections]))
            
            for d in detections:
                x1, y1, x2, y2 = d['bbox']
                color = (0, 0, 255) if d['is_danger'] else (255, 200, 0) if d['is_pet'] else (255, 0, 0)
                cv2.rectangle(processed_frame, (x1, y1), (x2, y2), color, 2)
                cv2.putText(processed_frame, d['class'], (x1, y1-10), cv2.FONT_HERSHEY_SIMPLEX, 0.5, color, 2)
        
        # Add timestamp overlay
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cv2.putText(processed_frame, timestamp, (10, frame.shape[0] - 10), 
                    cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        
        # Encode and store frame
        _, buffer = cv2.imencode('.jpg', processed_frame, [cv2.IMWRITE_JPEG_QUALITY, 80])
        with frame_lock:
            latest_frame = buffer.tobytes()
        
        time.sleep(0.04)  # ~25 FPS
    
    camera.release()
    system_state["camera_active"] = False

def add_alert(alert_type, message, priority=False, model=""):
    """Add alert to system state and database."""
    current_time = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Prevent spam
    for existing in system_state['alerts'][:3]:
        if existing['type'] == alert_type:
            return
    
    alert_data = {
        "type": alert_type,
        "message": message,
        "time": current_time,
        "priority": priority,
        "model": model
    }
    
    system_state['alerts'].insert(0, alert_data)
    system_state['alerts'] = system_state['alerts'][:20]
    
    # Save to database
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        cursor.execute('''
            INSERT INTO events (type, message, timestamp, priority, model)
            VALUES (?, ?, ?, ?, ?)
        ''', (alert_type, message, current_time, 1 if priority else 0, model))
        conn.commit()
        conn.close()
    except Exception as e:
        print(f"DB Error: {e}")

# ============================================
# API ROUTES
# ============================================

# --- Serve Frontend ---
@app.route('/')
def serve_frontend():
    return send_from_directory(app.static_folder, 'index.html')

@app.route('/<path:path>')
def serve_static(path):
    if os.path.exists(os.path.join(app.static_folder, path)):
        return send_from_directory(app.static_folder, path)
    return send_from_directory(app.static_folder, 'index.html')

# --- Camera Feed ---
@app.route('/api/video_feed')
def video_feed():
    def generate():
        while True:
            with frame_lock:
                if latest_frame is None:
                    time.sleep(0.1)
                    continue
                yield (b'--frame\r\n'
                       b'Content-Type: image/jpeg\r\n\r\n' + latest_frame + b'\r\n')
            time.sleep(0.04)
    
    return Response(generate(), mimetype='multipart/x-mixed-replace; boundary=frame')

# --- System State ---
@app.route('/api/stats')
def get_stats():
    return jsonify(system_state)

# --- Camera Control ---
@app.route('/api/camera/start', methods=['POST'])
def start_camera():
    global running, camera_thread
    if not running:
        running = True
        camera_thread = threading.Thread(target=camera_loop, daemon=True)
        camera_thread.start()
        return jsonify({"success": True, "message": "Camera started"})
    return jsonify({"success": False, "message": "Camera already running"})

@app.route('/api/camera/stop', methods=['POST'])
def stop_camera():
    global running
    running = False
    return jsonify({"success": True, "message": "Camera stopped"})

# --- Model Toggle ---
@app.route('/api/models/toggle', methods=['POST'])
def toggle_model():
    data = request.json
    model = data.get('model')
    enabled = data.get('enabled', False)
    
    if model in system_state['active_models']:
        system_state['active_models'][model] = enabled
        return jsonify({"success": True, "model": model, "enabled": enabled})
    return jsonify({"success": False, "error": "Invalid model"})

@app.route('/api/models/status')
def get_models_status():
    return jsonify(system_state['active_models'])

# --- Face Enrollment ---
@app.route('/api/faces/enroll', methods=['POST'])
def enroll_face():
    data = request.json
    image = data.get('image')
    name = data.get('name')
    role = data.get('role', 'Guest')
    
    if not image or not name:
        return jsonify({"success": False, "error": "Image and name required"})
    
    result = face_manager.enroll_face_from_base64(image, name, role)
    return jsonify(result)

@app.route('/api/faces/list')
def list_faces():
    faces = face_manager.get_enrolled_faces()
    return jsonify({"success": True, "faces": faces})

@app.route('/api/faces/delete', methods=['POST'])
def delete_face():
    data = request.json
    name = data.get('name')
    
    if not name:
        return jsonify({"success": False, "error": "Name required"})
    
    result = face_manager.delete_face(name)
    return jsonify(result)

# --- Pet Enrollment ---
@app.route('/api/pets/enroll', methods=['POST'])
def enroll_pet():
    data = request.json
    image = data.get('image')
    name = data.get('name')
    pet_type = data.get('type', 'dog')
    restricted = data.get('restricted_area', True)
    
    if not image or not name:
        return jsonify({"success": False, "error": "Image and name required"})
    
    result = pet_manager.enroll_pet_from_base64(image, name, pet_type, restricted)
    return jsonify(result)

@app.route('/api/pets/list')
def list_pets():
    pets = pet_manager.get_enrolled_pets()
    return jsonify({"success": True, "pets": pets})

@app.route('/api/pets/delete', methods=['POST'])
def delete_pet():
    data = request.json
    name = data.get('name')
    
    if not name:
        return jsonify({"success": False, "error": "Name required"})
    
    result = pet_manager.delete_pet(name)
    return jsonify(result)

# --- Siren Control ---
@app.route('/api/siren/toggle', methods=['POST'])
def toggle_siren():
    system_state['siren_active'] = not system_state['siren_active']
    status = "activated" if system_state['siren_active'] else "deactivated"
    add_alert("SIREN", f"Siren {status}", priority=True, model="SECURITY")
    return jsonify({"success": True, "siren_active": system_state['siren_active']})

# --- Alerts & History ---
@app.route('/api/alerts')
def get_alerts():
    return jsonify({"success": True, "alerts": system_state['alerts']})

@app.route('/api/history/events')
def get_event_history():
    limit = request.args.get('limit', 50, type=int)
    model = request.args.get('model', '')
    
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    
    if model:
        cursor.execute('SELECT * FROM events WHERE model = ? ORDER BY timestamp DESC LIMIT ?', (model, limit))
    else:
        cursor.execute('SELECT * FROM events ORDER BY timestamp DESC LIMIT ?', (limit,))
    
    events = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify({"success": True, "events": events})

@app.route('/api/history/visitors')
def get_visitor_history():
    date = request.args.get('date', datetime.now().strftime('%Y-%m-%d'))
    
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM visitors WHERE date = ? ORDER BY entry_time DESC', (date,))
    visitors = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify({"success": True, "visitors": visitors})

@app.route('/api/history/attendance')
def get_attendance():
    date = request.args.get('date', datetime.now().strftime('%Y-%m-%d'))
    
    conn = sqlite3.connect(db_path)
    conn.row_factory = sqlite3.Row
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM attendance WHERE date = ? ORDER BY check_in DESC', (date,))
    records = [dict(row) for row in cursor.fetchall()]
    conn.close()
    
    return jsonify({"success": True, "attendance": records})

# --- Snapshots ---
@app.route('/snapshots/<path:filename>')
def get_snapshot(filename):
    return send_from_directory('snapshots', filename)

# ============================================
# MAIN
# ============================================

if __name__ == '__main__':
    print("\n" + "="*50)
    print("  MORO AI - Integrated Surveillance System")
    print("="*50)
    print("\n📡 Starting server on http://localhost:5000")
    print("📹 Camera will start when you click 'Start Camera' in the dashboard")
    print("\nPress Ctrl+C to stop\n")
    
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)
