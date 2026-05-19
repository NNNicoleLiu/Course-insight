from flask import request
from group import group_ns, group_model, privacy_model
from database import db
from flask_restx import Resource
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity


@group_ns.route("/create")
class createGroup1(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(group_model)
    def post(self):
        """
        create a new group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        gid = "g" + str(db["id_count"].find_one({"name": "group"})["id"]).zfill(6)
        pid = data["pid"]
        project = db["Projects"].find_one({"pid": pid})
        if project["team_formation"] != "group":
            return {"message": "This is not a group project!"}, 400
        required_knowledge = project["required_knowledge"]
        min = project["min"]
        max = project["max"]
        user = db["UserProfile"].find_one({"mail": current_user})
        if user["group"] != []:
            return {"message": "You can just apply one group project!"}, 400
        skill_summary = [i.lower() for i in user["skill_summary"]]
        keywords = user["keywords"]
        deadline = project["deadline"]
        db["group"].insert_one(
            {
                "gid": gid,
                "name": data["name"],
                "target_project": pid,
                "project_required_knowledge": required_knowledge,
                "members": [current_user],
                "status": "waiting",
                "leader": current_user,
                "description": data.get("description", ""),
                "max": max,
                "min": min,
                "current": 1,
                "skill_summary": skill_summary,
                "skill_gap": [
                    skill.lower()
                    for skill in required_knowledge
                    if skill.lower() not in skill_summary
                ],
                "keywords": keywords,
                "skill_count": skill_summary,
                "deadline": deadline,
            }
        )

        db["projectApply"].update_one({"pid": pid}, {"$push": {"group": gid}})
        db["id_count"].update_one({"name": "group"}, {"$inc": {"id": 1}})
        db["UserProfile"].update_one({"mail": current_user}, {"$push": {"group": gid}})
        return {"message": "Successfully create a new group!"}, 201
