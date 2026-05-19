from flask import request, jsonify
from flask_bcrypt import Bcrypt
import re
from flask_mail import Message
from auth import auth_ns, resetconfirm_model, captchaconfirm_model
from datetime import datetime, timedelta
from database import db
from flask_restx import Resource

bcrypt = Bcrypt()


@auth_ns.route("/captchaconfirm")
class captchaConfirm(Resource):
    @auth_ns.expect(captchaconfirm_model)
    def post(self):
        User = db["UserInfo"]
        Temp = db["TempUser"]
        data = request.get_json()

        if not data["mail"]:
            return {"message": "Please enter your email!"}, 400
        if not is_valid_email(data["mail"].lower()):
            return {"message": "Please enter a valid email address"}, 400

        TempUser = Temp.find_one({"mail": data["mail"].lower()})

        if not TempUser:
            return {"message": "You need to send a captcha first!"}, 400

        if datetime.now() > TempUser["lastTime"] + timedelta(minutes=5):
            return {"message": "This CAPTCHA is already Expired! Please retry!"}, 400
        if TempUser["code"] != data["code"]:
            return {
                "message": "You should enter the correct CAPTCHA! Please retry!"
            }, 400

        return {"message": "Captcha confirm successfully"}, 200


@auth_ns.route("/resetconfirm")
class resetConfirm(Resource):
    @auth_ns.expect(resetconfirm_model)
    def put(self):
        User = db["UserInfo"]
        data = request.get_json()
        if not User.find_one({"mail": data["mail"]}):
            return {"message": "This email did not register!"}, 400
        Temp = db["TempUser"]
        # Hash the password
        hashed_password = bcrypt.generate_password_hash(data["password"]).decode(
            "utf-8"
        )

        TempUser = Temp.find_one({"mail": data["mail"].lower()})
        if not TempUser:
            return {"message": "Is this the email you just enter?"}, 400
        Temp.delete_one({"mail": data["mail"].lower()})
        # Update the user's password in the database
        User.update_one(
            {"mail": data["mail"].lower()}, {"$set": {"password": hashed_password}}
        )
        return {"message": "Password reset successfully"}, 200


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
