from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import project_ns, apply_model
from .recommendtool import (
    projectRecommend,
    projectStudentRecommend,
    projectGroupRecommend,
)


@project_ns.route("/recommend")
class projectsRecommend(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    def get(self):
        """
        return the recommend project list
        """
        current_user = get_jwt_identity()["mail"]
        cache = db["cache"].find_one({"user": current_user})
        current_u = db["UserProfile"].find_one({"mail": current_user})
        current_skill = []
        if current_u:
            current_skill = current_u["skill_summary"]
        if not current_skill:
            return {
                "message": "You do not have any skills right now! Please add skill summary or completed courses first!"
            }, 200
        project_length = db["Projects"].count_documents({})
        if not cache:
            result = projectRecommend(current_user)
            db.cache.update_one(
                {"user": current_user},
                {
                    "$set": {
                        "project_length": project_length,
                        "skill_summary": current_skill,
                        "project": result,
                    }
                },
                upsert=True,
            )
            return {"list": result}, 200

        cache_skill = cache["skill_summary"]
        cache_length = cache.get("project_length")
        if cache_skill != current_skill or cache_length != project_length:
            result = projectRecommend(current_user)
            db.cache.update_one(
                {"user": current_user},
                {
                    "$set": {
                        "project_length": project_length,
                        "skill_summary": current_skill,
                        "project": result,
                    }
                },
                upsert=True,
            )
            return {"list": result}, 200
        else:
            return {"list": cache["project"]}, 200


@project_ns.route("/getrankinproject")
class GetProjectRank(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "Project ID"})
    def get(self):
        """
        see your rank in this the project
        """
        current_user = get_jwt_identity()["mail"]
        pid = request.args.get("pid", "")
        pro = db["Projects"].find_one({"pid": pid})
        if pro["team_formation"] != "individual":
            return {"message": "This is not a individual project!"}, 200
        projects = db["cache"].find_one({"user": current_user})["project"]
        score = 0
        skill_gap = []
        skill_match = []
        for project in projects:
            if project.get("pid") == pid:
                score = project["score"]
                skill_gap = project["skill gap"]
                skill_match = project["Skills that match the project"]
        applylist = db["projectApply"].find_one({"pid": pid})["applylist"]
        if current_user not in [i["user"] for i in applylist]:
            applylist.append({"user": current_user, "score": score})
        sorted_list = sorted(applylist, key=lambda x: x["score"], reverse=True)
        rank = next(
            (
                index + 1
                for index, entry in enumerate(sorted_list)
                if entry["user"] == current_user
            ),
            None,
        )
        total = len(sorted_list)
        return {
            "score": score,
            "rank": rank,
            "total": total,
            "skill_gap": skill_gap,
            "Skills that match the project": skill_match,
        }, 200


@project_ns.route("/getgrouprank")
class GeGroupRank(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "Project ID"})
    def get(self):
        """
        for a group see your rank in this the project
        """
        current_user = get_jwt_identity()["mail"]

        if not db["UserProfile"].find_one({"mail": current_user})["group"]:
            return {"message": "You need to have a group!"}, 400
        current_group = db["UserProfile"].find_one({"mail": current_user})["group"][0]

        pid = request.args.get("pid", "")
        current_project = db["Projects"].find_one({"pid": pid})
        current_skill = current_project["required_knowledge"]
        current_applicator = db["projectApply"].find_one({"pid": pid})["group"]
        if not current_applicator:
            return {
                "rank": 1,
                "message": "There are no applicator right now!You will be the first!",
            }, 200

        result1 = projectGroupRecommend(pid)
        db.cache.update_one(
            {"project": pid},
            {
                "$set": {
                    "cache_applicator": current_applicator,
                    "skill_summary": current_skill,
                    "applicator": result1,
                }
            },
            upsert=True,
        )
        result = db["cache"].find_one({"project": pid})
        applicators = [
            {"gid": j["gid"], "score": j["score"], "skill_gap": j["skill_gap"]}
            for j in result["applicator"]
            if j["current"] >= j["min"]
        ]
        sorted_list = sorted(applicators, key=lambda x: x["score"], reverse=True)
        total = len(sorted_list)
        for i in range(0, len(sorted_list)):
            if sorted_list[i]["gid"] == current_group:
                return {
                    "score": sorted_list[i]["score"],
                    "rank": i + 1,
                    "total": total,
                    "skill_gap": sorted_list[i]["skill_gap"],
                }, 200
        return {"message": "You project was already approved!"}, 400


@project_ns.route("/applicatorrecommend")
class ApplicatorRecommend(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def get(self):
        """
        rank student according to the project apply list / rank group
        """
        pid = request.args.get("pid", "")
        cache = db["cache"].find_one({"project": pid})
        current_project = db["Projects"].find_one({"pid": pid})
        current_skill = current_project["required_knowledge"]
        applylist = db["projectApply"].find_one({"pid": pid})
        current_applicator = applylist["applylist"]

        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]
        if role == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403
        owner = db["Projects"].find_one({"pid": pid})["contact"]
        if current_user != owner:
            return {"message": "Unauthorized. You are not the owner!"}, 403

        if current_project["team_formation"] == "individual":
            if not current_applicator:
                return {"list": []}, 200

            result = projectStudentRecommend(pid)

            return {"list": result}, 200

        else:
            if not applylist["group"]:
                return {"list": []}, 200

            result = projectGroupRecommend(pid)

            return {"list": result}, 200


@project_ns.route("/individualrank")
class ApplicatorRecommend(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def get(self):
        """
        rank student according to the project apply list
        """
        pid = request.args.get("pid", "")
        group = db["Projects"].find_one({"pid": pid})["team_formation"]
        if group != "individual":
            return {"message": "this is not a individual project!"}, 400
        applylist = db["projectApply"].find_one({"pid": pid})["applylist"]
        sortedlist = sorted(applylist, key=lambda x: x["score"], reverse=True)
        return {"list": sortedlist}, 200
