from flask import Flask, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, timedelta
import secrets
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///temperatures.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = secrets.token_hex(16)
db = SQLAlchemy(app)

# Model Database
class Temperature(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    value = db.Column(db.Float, nullable=False)
    timestamp = db.Column(db.DateTime, nullable=False, default=datetime.utcnow)

class Client(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.String(50), unique=True, nullable=False)
    api_key = db.Column(db.String(64), nullable=False)
    description = db.Column(db.String(200))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

with app.app_context():
    db.create_all()
    if not Client.query.first():
        default_client = Client(
            client_id="wong ganteng",
            api_key=secrets.token_hex(32),
            description="Device Utama"
        )
        db.session.add(default_client)
        db.session.commit()

@app.route('/')
def index():
    clients = Client.query.all()
    return render_template('index.html', clients=clients)

@app.route('/api/data', methods=['POST'])
def receive_data():
    data = request.get_json()
    try:
        temperature = float(data['temperature'])
        new_temp = Temperature(value=temperature)
        db.session.add(new_temp)
        db.session.commit()
        return jsonify({'status': 'success', 'temperature': temperature})
    except:
        return jsonify({'error': 'Invalid data'}), 400

@app.route('/api/history', methods=['GET'])
def get_history():
    twenty_four_hours_ago = datetime.utcnow() - timedelta(hours=24)
    history = Temperature.query.filter(
        Temperature.timestamp >= twenty_four_hours_ago
    ).order_by(Temperature.timestamp.asc()).all()
    
    return jsonify([{
        'value': temp.value,
        'timestamp': temp.timestamp.isoformat()
    } for temp in history])

@app.route('/api/update_client', methods=['POST'])
def update_client():
    data = request.get_json()
    client = Client.query.get(data['id'])
    if client:
        client.client_id = data['new_client_id']
        client.description = data['new_description']
        db.session.commit()
        return jsonify({'status': 'success'})
    return jsonify({'error': 'Client not found'}), 404

if __name__ == '__main__':
    app.run(host='0.0.0.0', port=5000, debug=True)