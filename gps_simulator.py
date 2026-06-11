import json
import random
import time

# Starting Location
lat = 19.2813
lng = 73.0483

# Full path to vehicle_data.json
JSON_FILE = r"C:\Users\My Dell\OneDrive\Desktop\EDCIIT\IOT\Vehicle Tracking\vehicle_data.json"

print("GPS Simulator Started...")
print("Writing data to:")
print(JSON_FILE)
print("-" * 50)

while True:
    # Simulate vehicle movement
    lat += random.uniform(-0.0005, 0.0005)
    lng += random.uniform(-0.0005, 0.0005)

    data = {
        "id": "VH-027",
        "plate": "KA-03 BN 1208",
        "model": "Mahindra XUV700",
        "status": "moving",
        "speed": random.randint(40, 100),
        "battery": random.randint(40, 90),
        "fuel": random.randint(20, 80),
        "signal": random.randint(60, 100),
        "lat": round(lat, 6),
        "lng": round(lng, 6)
    }

    try:
        with open(JSON_FILE, "w") as f:
            json.dump(data, f, indent=4)

        print("✅ Updated Vehicle Data")
        print(data)
        print("-" * 50)

    except Exception as e:
        print("❌ Error writing file:")
        print(e)

    time.sleep(2)