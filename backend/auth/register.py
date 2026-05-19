from flask import request, jsonify, session
from flask_bcrypt import Bcrypt
import re
from flask_mail import Message
from auth import auth_ns, register_model
from datetime import datetime, timedelta
from database import db
from flask_restx import Resource
from flask_jwt_extended import create_access_token

bcrypt = Bcrypt()


@auth_ns.route("/register")
class register(Resource):
    @auth_ns.expect(register_model)
    def post(self):
        User = db["UserInfo"]
        Temp = db["TempUser"]
        data = request.get_json()
        if User.find_one({"mail": data["mail"].lower()}):
            return {"message": "This email is already registered"}, 400
        # # Hash the password
        hashed_password = bcrypt.generate_password_hash(data["password"]).decode(
            "utf-8"
        )
        # Insert new user into the database
        uid = "u" + str(db["id_count"].find_one({"name": "user"})["id"]).zfill(6)
        db["id_count"].update_one({"name": "user"}, {"$inc": {"id": 1}})
        User.insert_one(
            {
                "uid": uid,
                "username": data["username"],
                "password": hashed_password,
                "mail": data["mail"].lower(),
                "role": "student",
            }
        )
        db["UserProfile"].insert_one(
            {
                "uid": uid,
                "username": data["username"],
                "mail": data["mail"].lower(),
                "role": "student",
                "follower": 0,
                "following": 0,
                "group": [],
                "courses": [],
                "projects": [],
                "like": [],
                "skill_summary": [],
                "keywords": [],
                "introduction": "",
                "saved_job": [],
                "privacy": "public",
            }
        )
        db["mailbox"].insert_one(
            {"mail": data["mail"].lower(), "receive_messages": [], "send_messages": []}
        )
        db["follow"].insert_one(
            {"mail": data["mail"].lower(), "following": [], "follower": []}
        )

        # Temp.delete_one({'mail':data['mail'].lower()})
        user_identity = {
            "username": data["username"],
            "mail": data["mail"],
            "role": "student",
            "uid": uid,
        }
        access_token = create_access_token(identity=user_identity)

        # session['user'] = data['mail']
        return {
            "message": "Register successful",
            "access_token": access_token,
            "role": "student",
        }, 200
        # return  {'message': 'User registered successfully'}, 201


def validate_password(password):
    if not re.search(r"[A-Z]", password):
        return False
    if not re.search(r"[a-z]", password):
        return False
    if not re.search(r"[0-9]", password):
        return False
    if len(password) > 12:
        return False
    return True


def validate_username(username):
    if len(username) < 2 or len(username) > 16:
        return False
    return True


def outOfTime(InTemp):
    last_time = InTemp["lastTime"]
    time = datetime.now() - last_time
    if time < timedelta(seconds=30):
        return False
    return True


def is_valid_email(email):
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if re.match(pattern, email):
        return True
    else:
        return False
