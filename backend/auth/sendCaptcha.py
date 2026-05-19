from flask import request, jsonify
from flask_bcrypt import Bcrypt
import re
from flask_mail import Message
from auth import auth_ns, captcha_model
from datetime import datetime, timedelta
import secrets
from database import db
from mail import mail
from flask_restx import Resource

bcrypt = Bcrypt()


@auth_ns.route("/sendcaptcha")
class sendCaptcha(Resource):
    @auth_ns.expect(captcha_model)
    def post(self):
        Temp = db["TempUser"]
        User = db["UserInfo"]
        data = request.get_json()

        if not data["username"] or not data["password"]:
            return {"message": "Username are required"}, 400
        if not data["password"]:
            return {"message": "Password are required"}, 400
        if not data["passwordConfirm"]:
            return {"message": "Please enter your password twice"}, 400
        if not data["mail"]:
            return {"message": "Please enter your email!"}, 400
        if not validate_username(data["username"]):
            return {"message": "Username must be between 2 and 16 characters long"}, 400
        if not validate_password(data["password"]):
            return {
                "message": "Password must contain at least one uppercase letter, one lowercase letter, one digit, and be no longer than 12 characters"
            }, 400
        if not is_valid_email(data["mail"].lower()):
            return {"message": "Please enter a valid email address"}, 400
        if data["passwordConfirm"] != data["password"]:
            return {
                "message": "Please confirm the two passwords you enter are the same"
            }, 400
        if User.find_one({"username": data["username"]}):
            return {"message": "This username is already registered"}, 400
        if User.find_one({"mail": data["mail"].lower()}):
            return {"message": "This email is already registered"}, 400

        Email = data["mail"].lower()
        InTemp = Temp.find_one({"mail": data["mail"].lower()})
        if InTemp:
            if outOfTime(InTemp):
                return {
                    "message": "Please don’t send too frequently！You can just send once in 30s"
                }, 429
            else:
                newCode = secrets.token_hex(3)
                newTime = datetime.now()
                SendMail(mail, newTime, newCode, data["mail"].lower())
                Temp.update_one(
                    {"mail": data["mail"].lower()},
                    {"$set": {"lastTime": newTime, "code": newCode}},
                )

                return {
                    "message": f"CAPTCHA was sent to {Email} successfully! Please check your mailbox!"
                }, 201

        newCode = secrets.token_hex(3)
        newTime = datetime.now()
        SendMail(mail, newTime, newCode, data["mail"])
        Temp.insert_one(
            {"mail": data["mail"].lower(), "lastTime": newTime, "code": newCode}
        )
        return {
            "message": f"CAPTCHA was sent to {Email} successfully! Please check your mailbox!"
        }, 201


def SendMail(mail, time, code, recipent):
    msg = Message(
        "Your CAPTCHA",
        sender=("CISA Platform", "G506404@163.com"),
        recipients=[recipent],
    )
    msg.body = f"""
        Hello,THIS IS YOUR CAPTHA:
                {code}
        It is valid before {(time+timedelta(minutes=5)).strftime('%Y-%m-%d %H:%M:%S')} !
    """
    success = mail.send(msg)

    if success:
        return True
    else:
        return False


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
        return True
    return False


def is_valid_email(email):
    pattern = r"^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$"
    if re.match(pattern, email):
        return True
    else:
        return False
