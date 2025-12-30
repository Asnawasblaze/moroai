import cv2
import numpy as np
import time

class HazardDetector:
    def __init__(self):
        # Motion detection for flicker
        self.fgbg = cv2.createBackgroundSubtractorMOG2(history=100, varThreshold=50, detectShadows=False)
        
        # Persistence settings
        self.fire_counter = 0
        self.FIRE_THRESHOLD = 8 # Must be detected in 8 consecutive frames
        self.last_fire_bbox = None
        
    def detect_fire(self, frame):
        """Advanced Fire Detection using YCbCr color space + Motion analysis."""
        # 1. Convert to YCbCr (better for fire detection than HSV)
        ycrcb = cv2.cvtColor(frame, cv2.COLOR_BGR2YCrCb)
        y, cr, cb = cv2.split(ycrcb)
        
        # 2. Apply Fire Detection Rules (Research-based heuristics)
        # Condition 1: Y(x,y) > Cb(x,y)
        # Condition 2: Cr(x,y) > Cb(x,y)
        # Condition 3: Y > Y_mean, Cr > Cr_mean, Cb < Cb_mean
        y_mean = np.mean(y)
        cr_mean = np.mean(cr)
        cb_mean = np.mean(cb)
        
        mask1 = cv2.compare(y, cb, cv2.CMP_GT)
        mask2 = cv2.compare(cr, cb, cv2.CMP_GT)
        mask3 = cv2.inRange(ycrcb, (int(y_mean), int(cr_mean), 0), (255, 255, int(cb_mean)))
        
        color_mask = cv2.bitwise_and(mask1, mask2)
        color_mask = cv2.bitwise_and(color_mask, mask3)
        
        # 3. Motion/Flicker Check
        # Fire always moves; lights and windows do not.
        fgmask = self.fgbg.apply(frame)
        # Clean the motion mask
        kernel = np.ones((3, 3), np.uint8)
        fgmask = cv2.erode(fgmask, kernel, iterations=1)
        fgmask = cv2.dilate(fgmask, kernel, iterations=2)
        
        # 4. Combine Color and Motion
        fire_mask = cv2.bitwise_and(color_mask, fgmask)
        
        # 5. Filter by Area and Shape
        contours, _ = cv2.findContours(fire_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        
        potential_fire = False
        current_bbox = None
        
        for cnt in contours:
            area = cv2.contourArea(cnt)
            if area > 1500: # Smaller threshold because motion mask is tight
                # One last check: Fire is very bright in BGR center
                x, y_box, w, h = cv2.boundingRect(cnt)
                roi = frame[y_box:y_box+h, x:x+w]
                b, g, r = cv2.split(roi)
                # Fire center is usually very bright (white) or high R
                if np.mean(r) > 160 and np.mean(r) > np.mean(b) + 50:
                    potential_fire = True
                    current_bbox = (x, y_box, x+w, y_box+h)
                    break
                    
        # 6. Temporal Persistence (Flicker Confirmation)
        if potential_fire:
            self.fire_counter += 1
            self.last_fire_bbox = current_bbox
        else:
            self.fire_counter = max(0, self.fire_counter - 1)
            
        if self.fire_counter >= self.FIRE_THRESHOLD:
            return True, self.last_fire_bbox
            
        return False, None

    def detect_smoke(self, frame):
        """Standard smoke check using motion and grayish threshold."""
        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        blur = cv2.GaussianBlur(gray, (21, 21), 0)
        fgmask = self.fgbg.apply(frame) # Reuse motion subtractor
        
        _, thresh = cv2.threshold(blur, 200, 255, cv2.THRESH_BINARY)
        smoke_mask = cv2.bitwise_and(thresh, fgmask)
        
        contours, _ = cv2.findContours(smoke_mask, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        for cnt in contours:
            if cv2.contourArea(cnt) > 4000:
                return True
        return False
