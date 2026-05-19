from flask import request
from courses import course_ns
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db


@course_ns.route("/delete")
class deleteCompletedCourses(Resource):
    @jwt_required()
    @course_ns.doc(security="Bearer Auth", params={"cid": "course id"})
    def delete(self):
        """
        delete completed courses. A function for student user.
        """
        cid = request.args.get("cid", "")
        current_user = get_jwt_identity()["mail"]
        courses = db["UserProfile"].find_one({"mail": current_user})["courses"]
        course_skill = db["courses"].find_one({"id": cid})["skill_summary"]
        course_keywords = db["courses"].find_one({"id": cid})["keyword"]
        keywords = []
        for i in course_keywords.split(", "):
            keywords.append(i.replace(".", ""))
        if cid not in [i["id"] for i in courses]:
            return {"message": "You have not added this course!"}, 400
        result = db["UserProfile"].update_one(
            {"mail": current_user},
            {
                "$pull": {
                    "courses": {"id": cid},
                    "skill_summary": {"$in": course_skill},
                    "keywords": {"$in": keywords},
                }
            },
        )

        if result.modified_count > 0:
            return {"message": "delete success!"}, 200
        else:
            return {"message": "delete fail!"}, 400
