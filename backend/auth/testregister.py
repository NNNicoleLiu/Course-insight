from flask import request, jsonify
from flask_bcrypt import Bcrypt
import re
from flask_mail import Message
from auth import auth_ns
from datetime import datetime, timedelta
from database import db
from flask_restx import Resource

bcrypt = Bcrypt()


@auth_ns.route("/test")
class TESTregister(Resource):
    def post(self):
        User = db["UserInfo"]
        data = request.get_json()
        hashed_password = bcrypt.generate_password_hash(data["password"]).decode(
            "utf-8"
        )
        # Insert new user into the database
        User.insert_one(
            {
                "username": data["username"],
                "password": hashed_password,
                "mail": data["mail"].lower(),
                "role": "student",
            }
        )
        db["UserProfile"].insert_one(
            {
                "username": data["username"],
                "mail": data["mail"].lower(),
                "role": "student",
                "group": [],
                "courses": [],
                "projects": [],
                "skill_summary": [],
                "keywords": "[]",
            }
        )
        return {"message": "User registered successfully"}, 201
