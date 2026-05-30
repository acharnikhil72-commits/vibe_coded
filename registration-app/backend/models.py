from datetime import datetime
from extensions import db


class Registration(db.Model):
    __tablename__ = "registrations"

    id           = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name         = db.Column(db.String(120), nullable=False)
    section      = db.Column(db.String(80),  nullable=False)
    interested_in = db.Column(db.String(255), nullable=False)
    created_at   = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            "id":           self.id,
            "name":         self.name,
            "section":      self.section,
            "interested_in": self.interested_in,
            "created_at":   self.created_at.strftime("%Y-%m-%d %H:%M:%S"),
        }
