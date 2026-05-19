from flask import request
from group import group_ns, group_model
from database import db
from flask_restx import Resource
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity


@group_ns.route("/getmygroup")
class getGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    def get(self):
        """
        Get your group
        """
        data = get_jwt_identity()

        results = db["UserProfile"].find_one({"mail": data["mail"]})
        # groups=results['group']
        if not results:
            return {"groups": []}, 200
        messages = []
        for g in results["group"]:
            result = db["group"].find_one({"gid": g})
            message = {
                "name": result["name"],
                "description": result["description"],
                "gid": result["gid"],
                "target_project": result["target_project"],
                "status": result["status"],
                "project_required_knowledge": result["project_required_knowledge"],
                "members": result["members"],
                "leader": result["leader"],
                "max": result["max"],
                "min": result["min"],
                "current": result["current"],
                "skill_gap": result["skill_gap"],
                "deadline": str(result["deadline"]),
            }
            messages.append(message)
        return {"groups": messages}, 200


@group_ns.route("/getgroup")
class get1Group(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth", params={"gid": "group id"})
    def get(self):
        """
        Get a group through gid
        """
        data = get_jwt_identity()
        gid = request.args.get("gid", "")
        result = db["group"].find_one({"gid": gid})
        if not result:
            return {"message": "Not valid group!"}, 400
        message = {
            "name": result["name"],
            "description": result["description"],
            "gid": result["gid"],
            "target_project": result["target_project"],
            "status": result["status"],
            "project_required_knowledge": result["project_required_knowledge"],
            "members": result["members"],
            "leader": result["leader"],
            "max": result["max"],
            "min": result["min"],
            "current": result["current"],
            "skill_gap": result["skill_gap"],
            "deadline": str(result["deadline"]),
        }
        return {"groups": message}, 200


@group_ns.route("/getprojectgroup")
class getProjectGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def get(self):
        """
        Get all group under this project
        """
        current = get_jwt_identity()
        pid = request.args.get("pid", "")
        gids = db["projectApply"].find_one({"pid": pid})["group"]
        results = db["group"].find({"gid": {"$in": gids}})
        # groups=results['group']
        messages = []
        for result in results:
            message = {
                "name": result["name"],
                "description": result["description"],
                "gid": result["gid"],
                "pid": result["target_project"],
                "status": result["status"],
                "project_required_knowledge": result["project_required_knowledge"],
                "members": result["members"],
                "leader": result["leader"],
                "max": result["max"],
                "min": result["min"],
                "current": result["current"],
                "skill_gap": result["skill_gap"],
                "deadline": str(result["deadline"]),
            }
            messages.append(message)
        return {"groups": messages}, 200
