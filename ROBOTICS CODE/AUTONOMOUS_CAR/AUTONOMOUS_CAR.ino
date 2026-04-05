 
const int IN1 =  8;   
const int IN2 =  9;   
const int ENA = 10;   
const int IN3 = 12;   
const int IN4 = A2;  
const int ENB = 11;  

const int TRIG_F = 2;  const int ECHO_F = 3;
const int TRIG_L = A0; const int ECHO_L = A1;
const int TRIG_R = 6;  const int ECHO_R = 7;

const int BASE_SPEED   = 250;  
const int TURN_SPEED   = 200;  
const int SLOW_SPEED   = 180;  

//Distance Thresholds 
const int FRONT_THRESH  = 22;  
const int SIDE_WARN     = 26;  
const int SIDE_DANGER   = 14;  
const int NARROW_THRESH = 20;  

//Timing Parameters 
const int TURN_90      = 420;  
const int TURN_135     = 630;  
const int TURN_150     = 700;  
const int REVERSE_TIME = 250;  
const int PIVOT_TIME   = 180;  

const int SENSOR_SAMPLES = 3;
long distF, distL, distR;
int           dirChanges     = 0;
unsigned long dirChangeTimer = 0;
const int     LOOP_ESCAPE    = 3;     
const unsigned long ESCAPE_WINDOW = 2000; 

long getDistance(int trigPin, int echoPin);
long getDistanceAvg(int trigPin, int echoPin);
void moveForward();
void moveBackward();
void turnLeft();
void turnRight();
void stopMotors();
void setMotors(int leftSpeed, int rightSpeed);
int  proportionalCorrection(long dist, int warnThresh, int dangerThresh);
void registerDirChange();
void forceEscape();

void setup() {
  pinMode(IN1, OUTPUT); pinMode(IN2, OUTPUT); pinMode(ENA, OUTPUT);
  pinMode(IN3, OUTPUT); pinMode(IN4, OUTPUT); pinMode(ENB, OUTPUT);

  pinMode(TRIG_F, OUTPUT); pinMode(ECHO_F, INPUT);
  pinMode(TRIG_L, OUTPUT); pinMode(ECHO_L, INPUT);
  pinMode(TRIG_R, OUTPUT); pinMode(ECHO_R, INPUT);

  Serial.begin(9600);
  stopMotors();
  delay(500);

  Serial.println("=== Rover v2.1  (25x20cm / 7.4V / Mixed) ===");
  Serial.print("Startup F:"); Serial.print(getDistanceAvg(TRIG_F, ECHO_F));
  Serial.print("  L:");       Serial.print(getDistanceAvg(TRIG_L, ECHO_L));
  Serial.print("  R:");       Serial.println(getDistanceAvg(TRIG_R, ECHO_R));
  delay(500);
}

void loop() {


  distF = getDistanceAvg(TRIG_F, ECHO_F);
  distL = getDistanceAvg(TRIG_L, ECHO_L);
  distR = getDistanceAvg(TRIG_R, ECHO_R);

  Serial.print("F:"); Serial.print(distF);
  Serial.print("  L:"); Serial.print(distL);
  Serial.print("  R:"); Serial.println(distR);



  if (distF < FRONT_THRESH) {

    stopMotors();
    delay(120);
    moveBackward();
    delay(REVERSE_TIME);
    stopMotors();
    delay(80);
    distL = getDistanceAvg(TRIG_L, ECHO_L);
    distR = getDistanceAvg(TRIG_R, ECHO_R);
    registerDirChange(); 

    if (distL > distR) {
      turnLeft();
      delay(TURN_90);
    } else if (distR > distL) {
      turnRight();
      delay(TURN_90);
    } else {
      turnRight();
      delay(TURN_90 + 210);  
    }
    stopMotors();
    delay(80);

   
    moveForward();
    delay(140); 
    stopMotors();
    delay(60);

    long newFront = getDistanceAvg(TRIG_F, ECHO_F);
    if (newFront < FRONT_THRESH) {
      if (distL > distR) { turnLeft();  delay(180); }
      else               { turnRight(); delay(180); }
      stopMotors();
    }
    return;
  }

  bool leftDanger  = (distL < SIDE_DANGER);
  bool rightDanger = (distR < SIDE_DANGER);
  bool leftWarn    = (distL < SIDE_WARN);
  bool rightWarn   = (distR < SIDE_WARN);

  if (leftDanger && rightDanger) {
    setMotors(SLOW_SPEED, SLOW_SPEED);
    delay(25);
    return;
  }

  if (leftDanger) {
    setMotors(TURN_SPEED, -(TURN_SPEED / 2));
    delay(PIVOT_TIME);
    return;
  }
  if (rightDanger) {
    setMotors(-(TURN_SPEED / 2), TURN_SPEED);
    delay(PIVOT_TIME);
    return;
  }

  if (leftWarn && !rightWarn) {
    int correction = proportionalCorrection(distL, SIDE_WARN, SIDE_DANGER);
    setMotors(BASE_SPEED, BASE_SPEED - correction);
    delay(25);
    return;
  }
  if (rightWarn && !leftWarn) {
    int correction = proportionalCorrection(distR, SIDE_WARN, SIDE_DANGER);
    setMotors(BASE_SPEED - correction, BASE_SPEED);
    delay(25);
    return;
  }
  if (leftWarn && rightWarn) {
    if (distL < distR) {
      int c = proportionalCorrection(distL, SIDE_WARN, SIDE_DANGER);
      setMotors(BASE_SPEED, BASE_SPEED - c);
    } else {
      int c = proportionalCorrection(distR, SIDE_WARN, SIDE_DANGER);
      setMotors(BASE_SPEED - c, BASE_SPEED);
    }
    delay(25);
    return;
  }
  moveForward();
  delay(25);
}

void registerDirChange() {
  unsigned long now = millis();
  if (now - dirChangeTimer > ESCAPE_WINDOW) {
    dirChanges    = 0;
    dirChangeTimer = now;
  }
  dirChanges++;
  Serial.print("DirChange: "); Serial.println(dirChanges);
  if (dirChanges >= LOOP_ESCAPE) forceEscape();
}

void forceEscape() {
  Serial.println(">> FORCE ESCAPE");
  stopMotors();
  delay(200);
  moveBackward();
  delay(400);           
  stopMotors();
  delay(100);
  turnLeft();
  delay(TURN_150);    
  stopMotors();
  delay(100);
  dirChanges    = 0;
  dirChangeTimer = millis();
}

int proportionalCorrection(long dist, int warnThresh, int dangerThresh) {
  dist = constrain(dist, dangerThresh, warnThresh);
  return map(dist, warnThresh, dangerThresh, 0, 90);
}

long getDistanceAvg(int trigPin, int echoPin) {
  long total = 0;
  int  valid = 0;
  for (int i = 0; i < SENSOR_SAMPLES; i++) {
    long d = getDistance(trigPin, echoPin);
    if (d != 999) { total += d; valid++; }
    delayMicroseconds(800);
  }
  return (valid > 0) ? (total / valid) : 999;
}

long getDistance(int trigPin, int echoPin) {
  digitalWrite(trigPin, LOW);
  delayMicroseconds(2);
  digitalWrite(trigPin, HIGH);
  delayMicroseconds(10);
  digitalWrite(trigPin, LOW);
  long duration = pulseIn(echoPin, HIGH, 25000UL);
  if (duration == 0) return 999;
  return duration / 58L;
}


void setMotors(int leftSpeed, int rightSpeed) {
  if (leftSpeed >= 0) {
    digitalWrite(IN1, HIGH); digitalWrite(IN2, LOW);
  } else {
    digitalWrite(IN1, LOW);  digitalWrite(IN2, HIGH);
    leftSpeed = -leftSpeed;
  }
  analogWrite(ENA, constrain(leftSpeed, 0, 255));

  if (rightSpeed >= 0) {
    digitalWrite(IN3, HIGH); digitalWrite(IN4, LOW);
  } else {
    digitalWrite(IN3, LOW);  digitalWrite(IN4, HIGH);
    rightSpeed = -rightSpeed;
  }
  analogWrite(ENB, constrain(rightSpeed, 0, 255));
}

void moveForward()  { setMotors( BASE_SPEED,  BASE_SPEED); }
void moveBackward() { setMotors(-BASE_SPEED, -BASE_SPEED); }
void turnLeft()     { setMotors(-TURN_SPEED,  TURN_SPEED); }
void turnRight()    { setMotors( TURN_SPEED, -TURN_SPEED); }
void stopMotors()   { setMotors(0, 0); }