from flask import request
from group import group_ns, search_model, leader_model, invite_model
from database import db
from flask_restx import Resource
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity
from .recommendtool import groupStudentRecommend


@group_ns.route("/match")
class groupMatchStudent(Resource):
    @jwt_required()
    @group_ns.doc(
        security="Bearer Auth",
        params={"gid": "id of the group you want the match student"},
    )
    def post(self):
        """
        match student to join the group
        """
        gid = request.args.get("gid", "")
        current_user = get_jwt_identity()["mail"]
        if not gid:
            return {"message": "Invalid gid!"}, 400
        if not db["group"].find_one({"gid": gid}):
            return {"message": "Invalid gid!"}, 400
        group = db["group"].find_one({"gid": gid})
        groupMembers = group["members"]
        if current_user not in groupMembers:
            return {
                "message": "You can not match user because you are not in this group! "
            }, 400

        current_knowledge = group["project_required_knowledge"]
        if not current_knowledge:
            return {
                "message": "You group do not have any required knowledge right now! No recommendation will happen!"
            }, 200

        result = groupStudentRecommend(gid)

        return {"list": result}, 200


@group_ns.route("/invite")
class inviteGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(search_model)
    def post(self):
        """
        invite sb to join group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        invited_user = data["user"]
        if not db["group"].find_one({"gid": data["gid"]}):
            return {"message": "Invalid gid!"}, 400
        if current_user not in db["group"].find_one({"gid": data["gid"]})["members"]:
            return {
                "message": "You can not invite a new user because you are not in this group! "
            }, 400
        if invited_user in db["group"].find_one({"gid": data["gid"]})["members"]:
            return {"message": "This user is already in this group!"}, 400
        group = db["group"].find_one({"gid": data["gid"]})

        name = group["name"]
        gid = group["gid"]
        pid = group["target_project"]
        message = data.get("message", "Hoping for your join!")
        description = group["description"]
        skill = group["project_required_knowledge"]
        project = db["Projects"].find_one({"pid": pid})
        title = project["title"]

        invited_sendmail(
            invited_user, name, gid, description, message, skill, pid, title
        )
        return {"message": f"Successfully invited {invited_user}!"}, 201


def invited_sendmail(
    receive_address, name, gid, description, message, skill, pid, title
):
    body = f"""
            <!DOCTYPE html>
            <html>
            <body>
                <p>Dear user: {receive_address},</p>
                <p>This is a notice that you are invited to join group: <strong>{name}</strong>!</p>
                <p>Here are some information about this group:</p>
                <ul>
                    <li>Description: {description}</li>
                    <li>Target project: {pid}</li>
                    <li>Project title: {title}</li>
                    <li>Project required knowledge: {skill}</li>
                </ul>
                <p>If you are interested, you can click here to reach: <a href="http://localhost:3000/projects/{pid}"><strong>{pid}</strong></a>, and you can check the group ID: <strong>{gid}</strong> to join this group!</p>
                <p>Here is the message a group member sent to you:</p>
                <blockquote>{message}</blockquote>
                <p><strong>!!!Do not reply to this email!!!</strong></p>
            </body>
            </html>
        """
    receive_message = {
        "title": "Notification of group",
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
