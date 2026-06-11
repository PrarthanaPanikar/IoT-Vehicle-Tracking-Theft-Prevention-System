from flask import Flask, jsonify
from flask_cors import CORS
import json

app = Flask(__name__)
CORS(app)

JSON_FILE = r"C:\Users\My Dell\OneDrive\Desktop\EDCIIT\IOT\Vehicle Tracking\vehicle_data.json"

@app.route("/vehicle")
def vehicle():
    try:
        with open(JSON_FILE, "r") as f:
            data = json.load(f)

        return jsonify(data)

    except Exception as e:
        return jsonify({"error": str(e)})

if __name__ == "__main__":
    app.run(port=5050)