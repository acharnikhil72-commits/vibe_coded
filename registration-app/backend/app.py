from flask import Flask, request, jsonify
from flask_cors import CORS
from config import Config
from extensions import db
from models import Registration

app = Flask(__name__)
app.config.from_object(Config)

CORS(app)          # Allow requests from the HTML frontend
db.init_app(app)

# ─── Create tables automatically (mirrors spring.jpa.hibernate.ddl-auto=update) ───
with app.app_context():
    db.create_all()


# ──────────────────────────────────────────────────────────────────────────────
# POST /api/register  — Save a new registration
# ──────────────────────────────────────────────────────────────────────────────
@app.route("/api/register", methods=["POST"])
def register():
    data = request.get_json()

    # Basic validation
    required = ["name", "section", "interested_in"]
    missing  = [f for f in required if not data.get(f, "").strip()]
    if missing:
        return jsonify({"success": False,
                        "message": f"Missing fields: {', '.join(missing)}"}), 400

    # Check duplicate by name + section
    existing = Registration.query.filter_by(
        name=data["name"].strip(),
        section=data["section"].strip()
    ).first()
    if existing:
        return jsonify({"success": False,
                        "message": "A registration with this name and section already exists."}), 409

    reg = Registration(
        name          = data["name"].strip(),
        section       = data["section"].strip(),
        interested_in = data["interested_in"].strip(),
    )
    db.session.add(reg)
    db.session.commit()

    return jsonify({
        "success": True,
        "message": "Registration successful!",
        "data": reg.to_dict()
    }), 201


# ──────────────────────────────────────────────────────────────────────────────
# GET /api/registrations  — Fetch all registrations
# ──────────────────────────────────────────────────────────────────────────────
@app.route("/api/registrations", methods=["GET"])
def get_registrations():
    records = Registration.query.order_by(Registration.created_at.desc()).all()
    return jsonify({
        "success": True,
        "count":   len(records),
        "data":    [r.to_dict() for r in records]
    })


# ──────────────────────────────────────────────────────────────────────────────
# DELETE /api/registrations/<id>  — Remove a registration
# ──────────────────────────────────────────────────────────────────────────────
@app.route("/api/registrations/<int:reg_id>", methods=["DELETE"])
def delete_registration(reg_id):
    reg = Registration.query.get_or_404(reg_id)
    db.session.delete(reg)
    db.session.commit()
    return jsonify({"success": True, "message": f"Registration {reg_id} deleted."})


# ──────────────────────────────────────────────────────────────────────────────
if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=Config.DEBUG)
