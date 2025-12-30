from flask import Flask, render_template, Response, jsonify
import threading
import time
import os

app = Flask(__name__, template_folder='../templates')

# Serve snapshots
@app.route('/snapshots/<path:filename>')
def get_snapshot(filename):
    from flask import send_from_directory
    return send_from_directory(os.path.join(os.getcwd(), 'snapshots'), filename)

# Global state to be updated by surveillance_node
system_state = {
    "current_people": 0,
    "total_visitors": 0,
    "last_alert": "None",
    "hazard_detected": False,
    "violence_detected": False,
    "objects_in_scene": [],
    "active_faces": [],
    "alerts": [], # List of {type, message, time}
    "audio_status": "Idle"
}

latest_frame = None
frame_lock = threading.Lock()

@app.route('/')
def index():
    return render_template('dashboard.html')

@app.route('/api/stats')
def stats():
    return jsonify(system_state)

def generate_frames():
    global latest_frame
    while True:
        with frame_lock:
            if latest_frame is None:
                time.sleep(0.1)
                continue
            # Encode frame as JPEG
            yield (b'--frame\r\n'
                   b'Content-Type: image/jpeg\r\n\r\n' + latest_frame + b'\r\n')
        time.sleep(0.04) # ~25 FPS

@app.route('/video_feed')
def video_feed():
    return Response(generate_frames(),
                    mimetype='multipart/x-mixed-replace; boundary=frame')

def run_server():
    app.run(host='0.0.0.0', port=5000, debug=False, threaded=True)

if __name__ == '__main__':
    run_server()
