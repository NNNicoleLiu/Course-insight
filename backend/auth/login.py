from flask import request, jsonify, session
from flask_bcrypt import Bcrypt
from auth import auth_ns, login_model
from flask_jwt_extended import create_access_token
from database import db
from flask_restx import Resource

bcrypt = Bcrypt()


@auth_ns.route("/login")
class Login(Resource):
    @auth_ns.expect(login_model)
    def post(self):
        User = db["UserInfo"]
        data = request.get_json()
        if not data:
            return {"message": "Mail and password are required"}, 400
        if not data["mail"]:
            return {"message": "Mail address are required"}, 400
        if not data["password"]:
            return {"message": "Password are required"}, 400
        # Check if the user exists
        existing_user = User.find_one({"mail": data["mail"].lower()})
        if not existing_user:
            return {"message": "No such a User! Invalid mail or password"}, 401

        # Check if the password is correct
        if bcrypt.check_password_hash(existing_user["password"], data["password"]):
            user_identity = {
                "username": existing_user["username"],
                "mail": existing_user["mail"],
                "role": existing_user["role"],
            }  # ,'zid':existing_user['zid']
            access_token = create_access_token(identity=user_identity)
            # session['user'] = existing_user['mail']
            return {
                "message": "Login successful",
                "access_token": access_token,
                "role": existing_user["role"],
            }, 200
        else:
            return {"message": "Invalid mail or password"}, 401
