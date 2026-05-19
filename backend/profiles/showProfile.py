from flask import request, send_file, abort, Response
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from profiles import profile_ns
import gridfs
import io


@profile_ns.route("")
class showProfile(Resource):
    @jwt_required()
    @profile_ns.doc(security="Bearer Auth")
    def get(self):
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        userinfos = db["UserInfo"]
        user_info = userinfos.find_one({"mail": user_mail})
        user_profiles = db["UserProfile"]
        user_profile = user_profiles.find_one({"mail": user_mail})
        if user_info and user_profile:
            username = user_profile.get("username")
            mail = user_profile.get("mail")
            role = user_profile.get("role")
            group = user_profile.get("group")
            skill_summary = user_profile.get("skill_summary")
            privacy = user_profile.get("privacy")
            follower = user_profile.get("follower")
            following = user_profile.get("following")
            keywords = user_profile.get("keywords")
            image = user_profile.get("image")
        return {
            "username": username,
            "mail": mail,
            "role": role,
            "group": group,
            "skill_summary": skill_summary,
            "privacy": privacy,
            "following": following,
            "follower": follower,
            "image": image,
        }, 200
