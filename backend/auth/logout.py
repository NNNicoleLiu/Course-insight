from flask import request, jsonify, session
from auth import auth_ns
from flask_jwt_extended import JWTManager, jwt_required, get_jwt
from database import db
from jwt_utils import revoked_tokens
from flask_restx import Resource
from datetime import datetime, timedelta, timezone


@auth_ns.route("/logout")
class logout(Resource):
    @jwt_required()
    @auth_ns.doc(security="Bearer Auth")
    def post(self):
        # session.pop('user', None)
        jti = get_jwt()["jti"]
        # revoked_tokens.add(jti)
        expire_at = datetime.now(timezone.utc) + timedelta(hours=5)
        db["revoked_tokens"].insert_one({"jti": jti, "expireAt": expire_at})
        return {"message": "Logout successful"}, 200
