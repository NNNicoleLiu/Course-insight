from flask import request, jsonify
from admin import admin_ns
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db


@admin_ns.route("/rolechange")
class listRoleChange(Resource):
    @jwt_required()
    @admin_ns.doc(security="Bearer Auth")
    def get(self):
        collection = db["RoleChangeApplication"]
        current_user = get_jwt_identity()  # Get user information
        if current_user["role"] != "admin":
            return {"message": "Unauthorized. Only admin users can see this list."}, 403

        cursor = collection.find({})

        messages = []
        for document in cursor:
            message = {
                "name": document["name"],
                "email": document["email"],
                "reason": document["reason"],
                "status": document["status"],
                "apply Time": document["apply time"],
            }
            messages.append(message)

        return {"list": messages}, 201
