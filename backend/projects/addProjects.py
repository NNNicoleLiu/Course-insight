from flask import request
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import project_ns, project_model
from collections import Counter
from utils import run_transaction
from pymongo.errors import PyMongoError
from datetime import datetime


@project_ns.route("/add")
class addProjects(Resource):
    @jwt_required()
    @project_ns.expect(project_model)
    @project_ns.doc(security="Bearer Auth")
    def post(self):
        # Verify if they are an academic user
        current_user = get_jwt_identity()
        if current_user["role"] == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        current_mail = current_user["mail"]
        current_name = current_user["username"]
        pid = "p" + str(db["id_count"].find_one({"name": "project"})["id"]).zfill(6)

        # Get related data
        project_detail = request.get_json()
        limit = project_detail.get("limit")
        title = project_detail.get("title")
        background = project_detail.get("background")
        scope = project_detail.get("scope")
        required_knowledge = project_detail.get("required_knowledge", [])
        outcome = project_detail.get("outcome")
        team_formation = project_detail.get("team_formation")
        min = project_detail.get("min", 0)
        max = project_detail.get("max", 0)
        date_time_str = project_detail.get("deadline", "2026-07-25 21:00")
        deadline = datetime.strptime(date_time_str, "%Y-%m-%d %H:%M")
        projects = db["Projects"]
        projectApply = db["projectApply"]

        document = {
            "pid": pid,
            "owner": current_name,
            "contact": current_mail,
            "current": 0,
            "limit": limit,
            "title": title,
            "background": background,
            "scope": scope,
            "required_knowledge": required_knowledge,
            "relevant_courses": project_detail.get("relevant_courses", []),
            "outcome": outcome,
            "team_formation": team_formation,
            "like": 0,
            "like_by": [],
            "member": [],
            "min": min,
            "max": max,
            "deadline": deadline,
            "Required Knowledge and skills": project_detail.get(
                "Required Knowledge and skills", ""
            ),
        }

        if team_formation == "group":
            document2 = {
                "pid": pid,
                "limit": limit,
                "current": 0,
                "team_formation": team_formation,
                "applylist": [],
                "member": [],
                "group": [],
                "deadline": deadline,
            }
        else:
            document2 = {
                "pid": pid,
                "limit": limit,
                "current": 0,
                "team_formation": team_formation,
                "applylist": [],
                "member": [],
                "deadline": deadline,
            }

        def operations(session):
            db["id_count"].update_one(
                {"name": "project"}, {"$inc": {"id": 1}}, session=session
            )
            result = projects.insert_one(document, session=session)
            result1 = projectApply.insert_one(document2, session=session)

            course_ids = []
            if project_detail.get("relevant_courses", ""):
                skill_summary = required_knowledge
                query_conditions = [
                    {"title": {"$regex": course, "$options": "i"}}
                    for course in project_detail["relevant_courses"]
                ]
                relevant = db["courses"].find(
                    {"$or": query_conditions}, session=session
                )

                for i in relevant:
                    for s in i["skill_summary"]:
                        skill_summary.append(s)
                    course_ids.append(i["title"])
                counter = Counter(skill_summary)

                sorted_elements = sorted(
                    counter.items(), key=lambda x: x[1], reverse=True
                )
                result_list = [element for element, count in sorted_elements]
                db["Projects"].update_one(
                    {"pid": pid},
                    {"$set": {"required_knowledge": result_list}},
                    session=session,
                )
            return {"message": "Project added successfully.", "list": course_ids}, 201

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to add project. Error: {str(e)}"}, 500
