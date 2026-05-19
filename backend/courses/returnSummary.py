from flask import request, jsonify
from courses import course_ns, addcourse_model3
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from .tools import scraper
from database import db
from datetime import datetime, timedelta
import re
from collections import Counter


@course_ns.route("/summary")
class addCompletedCourses(Resource):
    @jwt_required()
    @course_ns.expect(addcourse_model3)
    @course_ns.doc(security="Bearer Auth")
    def post(self):
        """
        return courses  summary you add. A function for academic user to get skills.
        """
        current_user = get_jwt_identity()
        user = current_user["mail"]
        data = request.get_json()
        skill_summary = []
        count = set()
        for i in range(0, len(data["course_id"])):
            id = data["course_id"][i]
            if id not in count:
                count.add(id)
            else:
                continue
            course = db["courses"].find({"id": id})
            for j in course:
                for c in j["skill_summary"]:
                    skill_summary.append(c)
        return {"skill_summary": skill_summary}, 200
