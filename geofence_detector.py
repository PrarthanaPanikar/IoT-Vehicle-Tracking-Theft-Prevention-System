import paho.mqtt.client as mqtt
import json
import math

# ----------------------------
# MQTT CONFIG
# ----------------------------
BROKER = "broker.hivemq.com"
PORT = 1883

TOPIC_IN = "vehicle/data"
TOPIC_ALERT = "vehicle/alert"

# ----------------------------
# SAFE ZONE (HOME LOCATION)
# ----------------------------
HOME_LAT = 19.2813
HOME_LON = 73.0483

SAFE_RADIUS = 0.0020  # ~200 meters

# ----------------------------
# DISTANCE FUNCTION
# ----------------------------
def calculate_distance(lat1, lon1, lat2, lon2):
    return math.sqrt((lat1 - lat2)**2 + (lon1 - lon2)**2)

# ----------------------------
# MQTT CALLBACK
# ----------------------------
def on_message(client, userdata, message):
    data = json.loads(message.payload.decode())

    # SAFE CHECK (FIXED)
    if "latitude" not in data or "longitude" not in data:
        print("⚠️ Invalid data received:", data)
        return

    lat = data["latitude"]
    lon = data["longitude"]

    distance = calculate_distance(lat, lon, HOME_LAT, HOME_LON)

    print(f"Vehicle at ({lat}, {lon}) | Distance = {distance}")

    # ----------------------------
    # THEFT DETECTION LOGIC
    # ----------------------------
    if distance > SAFE_RADIUS:
        alert = {
            "status": "🚨 THEFT ALERT",
            "message": "Vehicle moved outside safe zone!",
            "lat": lat,
            "lon": lon
        }

        client.publish(TOPIC_ALERT, json.dumps(alert))
        print("🚨 ALERT SENT:", alert)

    else:
        print("✅ Vehicle is SAFE inside zone")

# ----------------------------
# MQTT SETUP
# ----------------------------
client = mqtt.Client()
client.connect(BROKER, PORT, 60)

client.subscribe(TOPIC_IN)
client.on_message = on_message

print("Geofence System Started... Listening for vehicle data")

client.loop_forever()