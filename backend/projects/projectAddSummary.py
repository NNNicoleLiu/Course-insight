from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import project_ns, summary_model
from collections import Counter


@project_ns.route("/summary")
class addProjectsSummary(Resource):
    @jwt_required()
    @project_ns.expect(summary_model)
    @project_ns.doc(security="Bearer Auth")
    def post(self):
        """
        return courses  summary you add. A function for academic user to get skills.
        """
        current_user = get_jwt_identity()
        if current_user["role"] != "academic":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        data = request.get_json()
        user = current_user["mail"]
        pid = data["pid"]
        project = db["Projects"].find_one({"pid": pid})
        owner = project.get("contact")
        original_knowledge = project.get("required_knowledge")
        if user != owner:
            return {"message": f"You did not own this project!"}, 400
        data = request.get_json()
        skill_summary = original_knowledge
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

        counter = Counter(skill_summary)

        sorted_elements = sorted(counter.items(), key=lambda x: x[1], reverse=True)

        result_list = [element for element, count in sorted_elements]
        db["Projects"].update_one(
            {"pid": pid}, {"$set": {"required_knowledge": result_list}}
        )
        return {"list": result_list}, 200
