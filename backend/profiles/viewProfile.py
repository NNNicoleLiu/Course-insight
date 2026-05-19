from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from profiles import profile_ns


@profile_ns.route("/view")
class viewProfile(Resource):
    @jwt_required()
    @profile_ns.doc(security="Bearer Auth", params={"user_mail": "user_mail"})
    def get(self):
        user_mail = request.args.get("user_mail", "")
        user_profiles = db["UserProfile"]
        user_profile = user_profiles.find_one({"mail": user_mail})
        privacy = user_profile.get("privacy")
        if user_profile:
            if privacy != "public":
                return {
                    "message": "This user hidden the profile! You could not view it"
                }, 400
            username = user_profile.get("username")
            mail = user_profile.get("mail")
            role = user_profile.get("role")
            group = user_profile.get("group")
            skill_summary = user_profile.get("skill_summary")
            image = user_profile.get("image")
            return {
                "username": username,
                "mail": mail,
                "role": role,
                "group": group,
                "skill_summary": skill_summary,
                "image": image,
            }, 200
        else:
            return {
                "message": "No such a user! Please check if this email is right"
            }, 400
