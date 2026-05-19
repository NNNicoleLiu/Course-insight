from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from profiles import profile_ns, updateprofile_model


@profile_ns.route("/update")
class updateProfile(Resource):
    @jwt_required()
    @profile_ns.doc(security="Bearer Auth")
    @profile_ns.expect(updateprofile_model)
    def put(self):
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        user_profile = db["UserProfile"].find_one({"mail": user_mail})
        re = ""
        data = request.get_json()
        if "username" in data or "skill_summary" in data or "privacy" in data:
            if "username" in data:
                db["UserProfile"].update_one(
                    {"mail": user_mail}, {"$set": {"username": data["username"]}}
                )
                db["UserInfo"].update_one(
                    {"mail": user_mail}, {"$set": {"username": data["username"]}}
                )
                re = re + "Profile updated successfully. "

            if "skill_summary" in data:
                db["UserProfile"].update_one(
                    {"mail": user_mail},
                    {"$set": {"skill_summary": data["skill_summary"]}},
                )
                db["UserProfile"].update_one(
                    {"mail": user_mail},
                    {"$addToSet": {"keywords": {"$each": data["skill_summary"]}}},
                )
                re += "Profile updated successfully. "
            if "privacy" in data:
                db["UserProfile"].update_one(
                    {"mail": user_mail}, {"$set": {"privacy": data["privacy"]}}
                )
                re += "Profile updated successfully. "
            if "image" in data:
                db["UserProfile"].update_one(
                    {"mail": user_mail}, {"$set": {"image": data["image"]}}
                )
            if len(re) > 0:
                return {"message": "Profile updated successfully. "}, 200
            else:
                return {"message": "invalid input"}, 400
        else:
            return {"message": "invalid input"}, 400
