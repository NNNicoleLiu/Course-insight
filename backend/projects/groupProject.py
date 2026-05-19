from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import project_ns, group_apply_model


@project_ns.route("/groupapply")
class GroupApplyProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"gid": "group id"})
    def post(self):
        """
        apply a new project as a group for the group leader
        """
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        gid = request.args.get("gid")
        group = db["group"].find_one({"gid": gid})
        if not group:
            return {
                "message": "No such a group! Please check if the group id is correct"
            }, 400
        if group["leader"] != user_mail:
            return {
                "message": "You have not right to apply a project for this group!"
            }, 400
        number = group["current"]
        pid = group["target_project"]
        project = db["Projects"].find_one({"pid": pid})
        max = project["max"]
        min = project["min"]
        type = project["team_formation"]
        applyList = db["projectApply"].find_one({"pid": pid})
        if type != "group":
            return {"message": "This is not a group project!!"}, 400
        if applyList["limit"] == applyList["current"]:
            return {"message": "This project is already full!!"}, 400
        if number < min:
            return {
                "message": f"Your group need at least: {min} user to apply this project"
            }, 400
        if number > max:
            return {
                "message": f"The limit member of a group this project is: {max}!!"
            }, 400
        if not applyList:
            return {"message": "This project id is invalid!"}, 400
        if int(applyList["current"]) >= int(applyList["limit"]):
            return {"message": "This project is already full!"}, 400
        if gid in applyList["member"]:
            return {"message": "You are already in this project!"}, 400
        if gid in applyList["applylist"]:
            return {"message": "You already apply for this project!"}, 400
        return {
            "message": "Apply success! If the application was approved members of your group will receive a mail!"
        }, 200


@project_ns.route("/groupapprove")
class GroupApproveProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(group_apply_model)
    def post(self):
        """
        approve a application from group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]
        gid = data["gid"]
        group = db["group"].find_one({"gid": gid})
        if role == "student":
            return {"message": "Only academic user can use this function!"}, 403
        pid = data["pid"]
        applyList = db["projectApply"].find_one({"pid": pid})
        if not applyList:
            return {"message": "This project is invalid!"}, 400
        if applyList["current"] >= applyList["limit"]:
            return {"message": "This project is already full!"}, 400
        if gid in applyList["member"]:
            return {"message": "Group are already in this project!"}, 400
        if group["current"] < group["min"]:
            return {
                "message": "There are not enough member in this group for this project!"
            }, 400
        db["group"].update_one({"gid": gid}, {"$set": {"status": "Approved"}})

        message = {
            "name": group["name"],
            "description": group["description"],
            "gid": group["gid"],
            "target_project": group["target_project"],
            "status": group["status"],
            "project_required_knowledge": group["project_required_knowledge"],
            "members": group["members"],
            "leader": group["leader"],
            "max": group["max"],
            "min": group["min"],
            "current": group["current"],
            "skill_gap": group["skill_gap"],
            "deadline": str(group["deadline"]),
        }
        db["projectApply"].update_one({"pid": pid}, {"$push": {"member": message}})
        db["projectApply"].update_one({"pid": pid}, {"$inc": {"current": 1}})
        db["Projects"].update_one({"pid": pid}, {"$inc": {"current": 1}})
        db["Projects"].update_one({"pid": pid}, {"$push": {"member": gid}})
        members = group.get("members")
        for member in members:
            db["UserProfile"].update_one({"mail": member}, {"$push": {"projects": pid}})
            sendmail(member, pid, current_user)
        return {"message": "success!"}, 200


@project_ns.route("/getprojectgroup")
class getProjectGroup(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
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
            if "status" == "wating":
                messages.append(message)

        return {"groups": messages}, 200


def sendmail(receive_address, pid, contact):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice regarding a project that you have applied for!</p>
    <p>Congratulations! You are now a member of project <strong>{pid}</strong>.</p>
    <p>The Project Manager's email is <strong>{contact}</strong>. If you have further questions, please send an email!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Notification of Project",
        "sender": "CISAP ROBOT",
        "message": body,
    }
    receive_result = db["mailbox"].update_one(
        {"mail": receive_address}, {"$push": {"receive_messages": receive_message}}
    )
    if receive_result.modified_count > 0:
        return 1
    else:
        return 0
