#  Sentrix – AI-Based Smart Surveillance System
**Sentrix** is an AI-powered real-time surveillance system designed to enhance safety using computer vision and machine learning. It detects **people, weapons, crowd density, and garbage objects** through live video streams and triggers alerts with snapshot storage.


# ✨ Project Images
<div align="center">
  <table>
    <tr>
      <td><img src="https://github.com/user-attachments/assets/b6212a4c-2141-42f6-b8f8-ecdd6dc32288" alt="Sidebar Screenshot 1" width="400"/></td>
      <td><img src="https://github.com/user-attachments/assets/9a52827a-2720-4c09-bec2-7bc11cee9133" alt="Sidebar Screenshot 2" width="400"/></td>
    </tr>
  </table>
</div>

<br>


# 🛠️ Hardware Components:-

### 🔌 **AUTONOMOUS CAR**
- **ARDUINO UNO**  - 1 piece
- **TT GEAR MOTORS (250 RPM)**  - 4 pieces  
- **PLASTICS-WHEELS**  - 4 piece
- **L298N MOTOR DRIVER** - 1 pieces
- **HC05-BLUETOOTH MODULE**  - 3 piece
- **3.7 VOLT LION BATTERY**  - 2 piece
- **BATTERY HOLDER**  - 1 piece
- **USB CABLE**  - 1 piece
- **JUMPER WIRES**
  - **MALE TO MALE**
  - **MALE TO FEMALE**
  - **FEMALE TO FEMALE**
- **3D PRINTED MATERIALS**


### 🦾 **2 DOF Robotic Arm Automation**
- **Robotic Arm**  - 3D PRINTED
- **MG995 SERVO MOTOR** - 2 piece
- **ESP32 MODULE** - 1 piece
- **3.7 VOLT LION BATTERY**  - 2 piece
- **BATTERY HOLDER**  - 1 piece
- **USB CABLE**  - 1 piece
- **JUMPER WIRES**
  - **MALE TO MALE**
  - **MALE TO FEMALE**
  - **FEMALE TO FEMALE**




### 🔌 **GAS SENSORS BOX**
- **ESP32 MICROCONTROLLER MODULE**  - 1 piece
- **DHT22 TEMP & HUMIDITY SENSORS**  - 1 piece
- **MQ-7 SENSORS**  - 1 piece
- **MQ-2 SENSORS**  - 1 piece
- **MQ-135 SENSORS**  - 1 piece
- **NEO 6M GPS SENSORS**  - 1 piece
- **3.7 VOLT LION BATTERY**  - 1 piece
- **BATTERY HOLDER**  - 1 piece
- **USB CABLE**  - 1 piece
- **JUMPER WIRES**
  - **MALE TO MALE**
  - **MALE TO FEMALE**
  - **FEMALE TO FEMALE**

The system integrates multiple ML models to monitor environments and automatically capture critical events for further analysis.

## SYSTEM ARCHITECTURE

<img src="https://github.com/user-attachments/assets/4cd8cd1a-23e1-4bd1-b65e-4d2b8c66b5d8" 
     alt="System Architecture" 
     width="600"/>

## TECHNICAL WORKFLOW

<img src="https://github.com/user-attachments/assets/beb8ad34-224c-494f-a62b-1e40cd87eca6" 
     alt="Technical Workflow" 
     width="600"/>


##  Machine Learning Component

The core of Sentrix is built using **YOLOv8 (You Only Look Once)** for real-time object detection.

### Models Used

1. **Pre-trained YOLOv8 Nano Model (`yolov8n.pt`)**

   * Used for:
     * Person detection
     * Crowd counting
   * Lightweight and optimized for real-time inference

2. **Custom Trained YOLOv8 Model**

   * Path: `runs/detect/weapon_detector/weights/best.pt`
   * Used for:
     * Weapon detection (knife, handgun, rifle)
     * Garbage classification (multi-class detection)

---
# 🛠️  Components:-

##  ML Pipeline

### 1. Input Stream

* Live video feed via IP webcam (`cv2.VideoCapture`)
* Frames processed in real-time

---

### 2. Object Detection

* Each frame is passed through YOLO models
* Bounding boxes, class labels, and confidence scores are extracted

Example:
* Person detection with confidence > 0.6
* Weapon detection for specific classes: *knife, handgun, rifle*

---

### 3. Multi-Condition Logic

The system intelligently combines detections:

* **Person only → Normal monitoring**
* **Weapon only → Suspicious object alert**
* **Person + Weapon → High-risk alert**

This fusion enables contextual decision-making instead of isolated detection.

---

### 4. Crowd Detection Logic

* Counts number of detected persons per frame
* Triggers alert when:


# ML Section :-
---

## 🧠 Machine Learning Component

The core of Sentrix is built using **YOLOv8 (You Only Look Once)** for real-time object detection.

### 🔍 Models Used

1. **Pre-trained YOLOv8 Nano Model (`yolov8n.pt`)**

   * Used for:

     * Person detection
     * Crowd counting
   * Lightweight and optimized for real-time inference

2. **Custom Trained YOLOv8 Model**

   * Path: `runs/detect/weapon_detector/weights/best.pt`
   * Used for:

     * Weapon detection (knife, handgun, rifle)
     * Garbage classification (multi-class detection)

---

## ⚙️ ML Pipeline

### 1. Input Stream

* Live video feed via IP webcam (`cv2.VideoCapture`)
* Frames processed in real-time

---

### 2. Object Detection

* Each frame is passed through YOLO models
* Bounding boxes, class labels, and confidence scores are extracted

Example:

* Person detection with confidence > 0.6
* Weapon detection for specific classes: *knife, handgun, rifle*



---

### 3. Multi-Condition Logic

The system intelligently combines detections:

* **Person only → Normal monitoring**
* **Weapon only → Suspicious object alert**
* **Person + Weapon → High-risk alert**

This fusion enables contextual decision-making instead of isolated detection.

---

### 4. Crowd Detection Logic

* Counts number of detected persons per frame
* Triggers alert when:

  ```
  person_count > threshold (e.g., 3)
  ```
* Includes cooldown mechanism to prevent alert spam



---

### 5. Garbage Detection (Custom ML Use Case)

* Uses trained YOLO model for multi-class garbage detection
* Tracks **newly appearing objects** using set comparison:

  ```
  new_objects = detected_objects - previous_objects
  ```
* Captures image only when new garbage is detected



---

### 6. Event Trigger & Storage

* When an event is detected:

  * Frame is saved as an image
  * Stored in Google Drive directory
* Includes cooldown timing to avoid redundant captures

---

## 🧪 Key ML Features

* ✅ Real-time object detection (low latency)
* ✅ Multi-model inference (person + weapon)
* ✅ Custom-trained dataset support
* ✅ Event-based image capture
* ✅ Context-aware alert system
* ✅ Edge-device friendly (YOLOv8n)

---

## 🏗️ Tech Stack

* **Python**
* **OpenCV** – Video processing
* **Ultralytics YOLOv8** – Object detection
* **NumPy (implicit)** – Data handling
* **Google Drive API (storage path usage)**

---

## 📊 Use Cases

*  Smart surveillance systems
*  Smart city monitoring
*  Crime detection (weapon + person)
*  Crowd management
* Waste detection & monitoring

# Web Section:-

## 🖥️ Frontend (React Dashboard)


### ⚙️ Technologies Used
- React.js
- Tailwind CSS
- Framer Motion
- Socket.IO Client

### 🎯 Features
-  Live surveillance feed display
-  Real-time alerts & notifications
-  AI chatbot assistant
-  Data visualization & analytics
-  Map-based location tracking
-  Report generation (PDF / TXT)


---
## Backend  Technologies Used
- Node.js
- Express.js
- mongodb
### 🔗 Backend Responsibilities
-  Receive sensor & image data  
-  Process AI detection results  
-  Store structured data  
-  Send data to frontend  
-  Trigger alerts & notifications  


