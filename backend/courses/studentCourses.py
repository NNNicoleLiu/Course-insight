from flask import request, jsonify
from courses import course_ns, addcourse_model2, addcourse_model3
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from .tools import scraper
from database import db
from datetime import datetime, timedelta
import re
from collections import Counter


@course_ns.route("/get/keywords")
class addCompletedCourses(Resource):
    @jwt_required()
    @course_ns.expect(addcourse_model2)
    @course_ns.doc(security="Bearer Auth")
    def post(self):
        """
        add completed courses. A function for student user.
        """
        data = request.get_json()

        result = db["courses"].find(
            {"title": {"$regex": data["course_name"], "$options": "i"}}
        )
        messages = []
        for i in result:
            message = {
                "title": i["title"],
                "cid": i["id"],
                "summary": i["summary"],
                "keywords": i["keyword"],
            }
            messages.append(message)
        if messages:
            return {"courses": messages}, 200
        else:
            return {"message": "No valid data provided."}, 400


@course_ns.route("/completed/confirm")
class addCompletedCourses(Resource):
    @jwt_required()
    @course_ns.expect(addcourse_model3)
    @course_ns.doc(security="Bearer Auth")
    def post(self):
        """
        Confirm courses you just add. A function for student user.
        """
        current_user = get_jwt_identity()
        user = current_user["mail"]
        data = request.get_json()
        messages = []
        keywords = []
        skill_summary = []
        # db['UserProfile'].update_one({"mail":user},{"$set":{"courses":[]}})
        # db['UserProfile'].update_one({"mail":user},{"$set":{'keywords':[],'skill_summary':[]}})
        for i in range(0, len(data["course_id"])):
            id = data["course_id"][i]
            course = db["courses"].find({"id": id})
            for j in course:
                message = {
                    "title": j["title"],
                    "id": j["id"],
                    "summary": j["summary"],
                    "keywords": j["keyword"],
                }
                if message not in db["UserProfile"].find_one({"mail": user})["courses"]:
                    messages.append(message)
                    for i in j["skill_summary"]:
                        skill_summary.append(i)
                    for i in j["keyword"].split(", "):
                        keywords.append(i.replace(".", ""))
        if messages:
            db["UserProfile"].update_one(
                {"mail": user}, {"$push": {"courses": {"$each": messages}}}
            )
            db["UserProfile"].update_one(
                {"mail": user},
                {
                    "$push": {
                        "keywords": {"$each": keywords},
                        "skill_summary": {"$each": skill_summary},
                    }
                },
            )
            db["UserProfile"].update_one(
                {"mail": user}, {"$addToSet": {"keywords": {"$each": skill_summary}}}
            )
            skill_summary_all = (
                db["UserProfile"].find_one({"mail": user}).get("skill_summary")
            )
            counter = Counter(skill_summary_all)
            sorted_elements = sorted(counter.items(), key=lambda x: x[1], reverse=True)
            result_list = [element for element, count in sorted_elements]
            db["UserProfile"].update_one(
                {"mail": user}, {"$set": {"skill_summary": result_list}}
            )
            return {"message": "Add successfully!"}, 200
        else:
            return {"message": "No valid data provided."}, 400


@course_ns.route("/completed/get")
class getCompletedCourses(Resource):
    @jwt_required()
    @course_ns.doc(security="Bearer Auth")
    def get(self):
        """
        Get courses you have added. A function for student user.
        """
        current_user = get_jwt_identity()
        user = current_user["mail"]
        data = db["UserProfile"].find_one({"mail": user})
        if not data:
            return {"courses": []}, 200
        messages = []
        for i in data["courses"]:
            message = {
                "title": i["title"],
                "cid": i["id"],
                "summary": i["summary"],
                "keywords": i["keywords"],
            }
            messages.append(message)
        return {"courses": messages}, 200
