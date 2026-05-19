from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import (
    project_ns,
    apply_model,
    approve_model,
    edit_model,
    group_apply_model,
)
from utils import run_transaction
from pymongo.errors import PyMongoError
from datetime import datetime


@project_ns.route("/ownproject")
class AcademicGetProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    def get(self):
        """
        academic see the project they created
        """
        current_user = get_jwt_identity()["mail"]
        if get_jwt_identity()["mail"] == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        def operations(session):
            projects = db["Projects"].find({"contact": current_user}, session=session)
            returnList = []
            for project in projects:
                re = {
                    "pid": project["pid"],
                    "owner": project["owner"],
                    "contact": project["contact"],
                    "current": project["current"],
                    "limit": project["limit"],
                    "title": project["title"],
                    "background": project["background"],
                    "scope": project["scope"],
                    "required_knowledge": project["required_knowledge"],
                    "outcome": project["outcome"],
                    "team_formation": project["team_formation"],
                    "like": project["like"],
                    "like_by": project["like_by"],
                    "member": project["member"],
                    "Required Knowledge and skills": project.get(
                        "Required Knowledge and skills", ""
                    ),
                    "relevant_courses": project["relevant_courses"],
                    "max": project["max"],
                    "min": project["min"],
                    "deadline": str(project["deadline"]),
                }
                returnList.append(re)

            bytime = int(request.args.get("bytime", 1))
            if bytime == -1:
                returnList.reverse()

            return {"Your projects information": returnList}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to retrieve projects. Error: {str(e)}"}, 500


@project_ns.route("/editproject")
class AcademicEditProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(edit_model)
    def put(self):
        """
        academic edit the project they created
        """
        current_user = get_jwt_identity()["mail"]
        update_info = request.get_json()

        if len(update_info) < 2:
            return {"message": "You must input edit value!"}, 400

        pid = update_info.get("pid")
        if not pid:
            return {"message": "You must input a pid"}, 400

        project = db["Projects"].find_one({"pid": pid})
        if not project:
            return {"message": "Invalid pid"}, 400

        if get_jwt_identity()["role"] == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        update_data = {}

        def operations(session):
            count = 0
            if "limit" in update_info:
                this = db["Projects"].find_one({"pid": pid}, session=session)
                if update_info["limit"] <= 0:
                    return {
                        "message": "Edit fail! The limit must be larger than 0!"
                    }, 400
                if this["current"] > update_info["limit"]:
                    return {
                        "message": "Edit fail! The number of current users is larger than your new limit"
                    }, 400
                update_data["limit"] = update_info["limit"]

            if "title" in update_info:
                update_data["title"] = update_info["title"]
            if "min" in update_info and project["team_formation"] == "group":

                update_data["min"] = update_info["min"]
                groups = db["projectApply"].find_one({"pid": pid})
                for gid in groups:
                    db["group"].update_one(
                        {"gid": gid},
                        {"$set": {"min": update_info["min"]}},
                        session=session,
                    )
            if "max" in update_info and project["team_formation"] == "group":
                this = db["Projects"].find_one({"pid": pid}, session=session)
                if update_info["max"] < this["current"]:
                    return {
                        "message": "Edit fail! The number of current users is larger than your max number"
                    }, 400
                update_data["max"] = update_info["max"]
                for gid in groups:
                    db["group"].update_one(
                        {"gid": gid},
                        {"$set": {"max": update_info["max"]}},
                        session=session,
                    )

            if "deadline" in update_info:
                deadline = datetime.strptime(update_info["deadline"], "%Y-%m-%d %H:%M")
                update_data["deadline"] = deadline
            if "background" in update_info:
                update_data["background"] = update_info["background"]
            if "scope" in update_info:
                update_data["scope"] = update_info["scope"]
            if "outcome" in update_info:
                update_data["outcome"] = update_info["outcome"]
            if "Required Knowledge and skills" in update_info:
                update_data["Required Knowledge and skills"] = update_info[
                    "Required Knowledge and skills"
                ]
            if "relevant_courses" in update_info:
                update_data["relevant_courses"] = update_info["relevant_courses"]
            if "required_knowledge" in update_info:
                update_data["required_knowledge"] = update_info["required_knowledge"]

            count += (
                db["Projects"]
                .update_one({"pid": pid}, {"$set": update_data}, session=session)
                .modified_count
            )
            return count

        try:
            count = run_transaction(db, operations)
            if isinstance(count, int):
                return count
            if count > 0:
                return {"message": "Edit success"}, 200
            else:
                return {"message": "Nothing changed"}, 200
        except PyMongoError as e:
            return {"message": f"Failed to edit project. Error: {str(e)}"}, 500


@project_ns.route("/applyinformation")
class ProjectApplyList(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def get(self):
        """
        see the project apply list
        """
        pid = request.args.get("pid", "")
        current_user = get_jwt_identity()["mail"]

        if get_jwt_identity()["role"] == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        if not pid:
            return {"message": "Project ID is not valid!"}, 400

        def operations(session):
            project = db["Projects"].find_one({"pid": pid}, session=session)
            if not project:
                self.response = {"message": "Project is not valid!"}, 400
                return

            owner = project.get("contact")
            if current_user != owner:
                self.response = {"message": "You did not own this project!"}, 400
                return

            result = db["projectApply"].find({"pid": pid}, session=session)
            returnList = []
            for i in result:
                re = {
                    "pid": i["pid"],
                    "limit": i["limit"],
                    "current": i["current"],
                    "team_formation": i["team_formation"],
                    "applylist": [j["user"] for j in i["applylist"]],
                    "member": i["member"],
                    "deadline": str(i["deadline"]),
                }
                returnList.append(re)

            return {"apply information": returnList}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {
                "message": f"Failed to retrieve apply information. Error: {str(e)}"
            }, 500


@project_ns.route("/applylist")
class ProjectApplyList(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    def get(self):
        """
        see the project apply list
        """
        current_user = get_jwt_identity()["mail"]
        if get_jwt_identity()["role"] == "student":
            return {
                "message": "Unauthorized. Only academic users can add projects."
            }, 403

        def operations(session):
            pids = db["Projects"].find({"contact": current_user}, session=session)
            returnList = []
            for id in pids:
                result = db["projectApply"].find({"pid": id["pid"]}, session=session)
                for i in result:
                    re = {
                        "pid": i["pid"],
                        "limit": i["limit"],
                        "current": i["current"],
                        "team_formation": i["team_formation"],
                        "applylist": [j["user"] for j in i["applylist"]],
                        "member": i["member"],
                        "deadline": str(i["deadline"]),
                    }
                    returnList.append(re)

            bytime = int(request.args.get("bytime", 1))
            if bytime == -1:
                returnList.reverse()

            return {"apply list": returnList}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to retrieve apply list. Error: {str(e)}"}, 500


@project_ns.route("/approve")
class ApproveProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(approve_model)
    def post(self):
        """
        approve a application individual
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role == "student":
            return {
                "message": "Unauthorized. Only academic users can approve projects."
            }, 403

        pid = data["pid"]
        student_mail = data["student_mail"]

        def operations(session):
            applyList = db["projectApply"].find_one({"pid": pid}, session=session)
            if not applyList:
                return {"message": "This project id is invalid!"}, 400
            current_time = datetime.now()
            if current_time > applyList["deadline"]:
                return {"message": "This project is already close!"}, 400
            if int(applyList["current"]) >= int(applyList["limit"]):
                return {"message": "This project is already full!"}, 400

            if student_mail in applyList["member"]:
                return {"message": "Student is already in this project!"}, 400

            if student_mail not in [i["user"] for i in applyList["applylist"]]:
                return {"message": "This student did not apply for this project!"}, 400

            db["projectApply"].update_one(
                {"pid": pid}, {"$push": {"member": student_mail}}, session=session
            )
            db["projectApply"].update_one(
                {"pid": pid},
                {"$pull": {"applylist": {"user": student_mail}}},
                session=session,
            )
            db["projectApply"].update_one(
                {"pid": pid}, {"$inc": {"current": 1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$inc": {"current": 1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$push": {"member": student_mail}}, session=session
            )
            db["UserProfile"].update_one(
                {"mail": student_mail}, {"$push": {"projects": pid}}, session=session
            )

            sendmail(db, student_mail, pid, current_user, session)

            return {"message": "success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to approve project. Error: {str(e)}"}, 500


@project_ns.route("/removeuser")
class RemoveProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(approve_model)
    def delete(self):
        """
        remove a student from project
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role == "student":
            return {"message": "Only academic users can use this function!"}, 403

        pid = data["pid"]
        student_mail = data["student_mail"]

        def operations(session):
            project = db["Projects"].find_one({"pid": pid}, session=session)
            if not project:
                return {"message": "Invalid project ID!"}, 400

            if student_mail not in project.get("member", []):
                return {"message": "This student is not in this project!"}, 400

            db["projectApply"].update_one(
                {"pid": pid}, {"$pull": {"member": student_mail}}, session=session
            )
            db["projectApply"].update_one(
                {"pid": pid}, {"$inc": {"current": -1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$inc": {"current": -1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$pull": {"member": student_mail}}, session=session
            )
            db["UserProfile"].update_one(
                {"mail": student_mail}, {"$pull": {"projects": pid}}, session=session
            )

            RemoveSendmail(db, student_mail, pid, current_user, session)

            return {"message": "Remove success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {
                "message": f"Failed to remove user from project. Error: {str(e)}"
            }, 500


@project_ns.route("/removegroup")
class RemoveGroupProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(group_apply_model)
    def delete(self):
        """
        remove a group from project
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role == "student":
            return {"message": "Only academic users can use this function!"}, 403

        gid = data["gid"]
        pid = data["pid"]

        def operations(session):
            project = db["Projects"].find_one({"pid": pid}, session=session)
            if not project:
                return {"message": "Invalid project ID!"}, 400

            if gid not in project.get("member", []):
                return {"message": "This group is not in this project!"}, 400

            db["projectApply"].update_one(
                {"pid": pid}, {"$pull": {"member": gid}}, session=session
            )
            db["projectApply"].update_one(
                {"pid": pid}, {"$inc": {"current": -1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$inc": {"current": -1}}, session=session
            )
            db["Projects"].update_one(
                {"pid": pid}, {"$pull": {"member": gid}}, session=session
            )

            members = project.get("members", [])
            for member in members:
                db["UserProfile"].update_one(
                    {"mail": member}, {"$pull": {"projects": pid}}, session=session
                )

                RemoveSendmail(db, member, pid, current_user, session)

            return {"message": "Remove success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {
                "message": f"Failed to remove group from project. Error: {str(e)}"
            }, 500


@project_ns.route("/delete")
class DeleteProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(apply_model)
    def delete(self):
        """
        delete a project
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role == "student":
            return {"message": "Only academic users can use this function!"}, 403

        pid = data["pid"]

        def operations(session):
            project = db["Projects"].find_one({"pid": pid}, session=session)
            if not project:
                return {"message": "Invalid project!"}, 400

            owner = project.get("contact")
            if current_user != owner and role != "admin":
                return {"message": "You do not own this project!"}, 403

            if project["current"] != 0:
                return {
                    "warning": "There are still students in this project. Are you sure you want to delete it?"
                }, 400

            db["Projects"].delete_one({"pid": pid}, session=session)
            db["projectApply"].delete_one({"pid": pid}, session=session)

            return {"message": "Delete success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to delete project. Error: {str(e)}"}, 500


@project_ns.route("/forcedelete")
class ForceDeleteProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(apply_model)
    def delete(self):
        """
        Force delete a project
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role == "student":
            return {"message": "Only admin can use this function!"}, 403

        pid = data["pid"]

        def operations(session):
            project = db["Projects"].find_one({"pid": pid}, session=session)
            if not project:
                return {"message": "Invalid project!"}, 400

            owner = project.get("contact")
            if current_user != owner:
                return {"message": "You do not own this project!"}, 403

            if project["team_formation"] != "group":
                for member in project["member"]:
                    DeleteSendmail(db, member, pid, owner, session)
                    db["UserProfile"].update_one(
                        {"mail": member}, {"$pull": {"projects": pid}}, session=session
                    )

                likes = project.get("likeby")
                if likes:
                    for member in likes:
                        db["UserProfile"].update_one(
                            {"mail": member}, {"$pull": {"like": pid}}, session=session
                        )

                db["Projects"].delete_one({"pid": pid}, session=session)
                db["projectApply"].delete_one({"pid": pid}, session=session)
            else:
                for gid in project["member"]:
                    groups = db["group"].find_one({"gid": gid}, session=session)
                    if groups:
                        for member in groups["members"]:
                            db["UserProfile"].update_one(
                                {"mail": member},
                                {"$pull": {"projects": pid}},
                                session=session,
                            )
                            db["UserProfile"].update_one(
                                {"mail": member},
                                {"$pull": {"group": gid}},
                                session=session,
                            )
                            DeleteSendmail(db, member, pid, owner, session)
                    db["group"].delete_one({"gid": gid}, session=session)

                likes = project.get("likeby")
                if likes:
                    for member in likes:
                        db["UserProfile"].update_one(
                            {"mail": member}, {"$pull": {"like": pid}}, session=session
                        )

                db["Projects"].delete_one({"pid": pid}, session=session)
                db["projectApply"].delete_one({"pid": pid}, session=session)

            return {"message": "Force delete success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to force delete project. Error: {str(e)}"}, 500


@project_ns.route("/endproject")
class EndAProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "pid"})
    def post(self):
        """
        End a project
        """
        current_user = get_jwt_identity()["mail"]
        role = get_jwt_identity()["role"]

        if role != "admin":
            return {"message": "Only admin can use this function!"}, 403

        pid = request.args.get["pid"]

        def operations(session):
            project = db["projectApply"].find_one({"pid": pid}, session=session)
            if not project:
                return {"message": "Invalid project!"}, 400

            owner = project.get("contact")
            if current_user != owner:
                return {"message": "You do not own this project!"}, 403

            if project["team_formation"] != "group":
                for member["name"] in project["applylist"]:
                    EndSendmail(db, member, pid, owner, session)
                db["projectApply"].update_one({"pid": pid}, {"$set": {"applylist": []}})
            else:
                for gid in project["group"]:

                    groups = db["group"].find_one({"gid": gid}, session=session)
                    if groups:
                        for member in groups["members"]:
                            db["UserProfile"].update_one(
                                {"mail": member},
                                {"$pull": {"group": gid}},
                                session=session,
                            )
                            EndSendmail(db, member, pid, owner, session)
                    db["group"].delete_one({"gid": gid}, session=session)
                    db["projectApply"].update_one(
                        {"pid": pid}, {"$pull": {"group": gid}}
                    )

            return {"message": "End a project success!"}, 200

        try:
            response = run_transaction(db, operations)
            return response
        except PyMongoError as e:
            return {"message": f"Failed to end a project. Error: {str(e)}"}, 500


def sendmail(db, receive_address, pid, contact, session=None):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice of a project that you have applied!</p>
    <p>Congratulations! Now you have already been a member of project <strong>{pid}</strong>.</p>
    <p>Project Manager's email is <strong>{contact}</strong>, if you have further questions please send an email!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Notification of Project",
        "sender": "CISAP ROBOT",
        "message": body,
    }

    try:
        receive_result = db["mailbox"].update_one(
            {"mail": receive_address},
            {"$push": {"receive_messages": receive_message}},
            session=session,
        )
        if receive_result.modified_count > 0:
            return 1
        else:
            return 0
    except PyMongoError:
        return 0


def RemoveSendmail(db, receive_address, pid, contact, session=None):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice regarding your project <strong>{pid}</strong>!</p>
    <p>Unfortunately, you have been removed from project <strong>{pid}</strong>.</p>
    <p>Project Manager's email is <strong>{contact}</strong>. If you have further questions, please send an email!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Notification of Project",
        "sender": "CISAP ROBOT",
        "message": body,
    }

    try:
        receive_result = db["mailbox"].update_one(
            {"mail": receive_address},
            {"$push": {"receive_messages": receive_message}},
            session=session,
        )
        if receive_result.modified_count > 0:
            return 1
        else:
            return 0
    except PyMongoError:
        return 0


def DeleteSendmail(db, receive_address, pid, contact, session=None):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice regarding your project <strong>{pid}</strong>!</p>
    <p>Unfortunately, your project <strong>{pid}</strong> has been deleted by the owner.</p>
    <p>Project Manager's email is <strong>{contact}</strong>. If you have further questions, please send an email!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Notification of Project",
        "sender": "CISAP ROBOT",
        "message": body,
    }

    try:
        receive_result = db["mailbox"].update_one(
            {"mail": receive_address},
            {"$push": {"receive_messages": receive_message}},
            session=session,
        )
        if receive_result.modified_count > 0:
            return 1
        else:
            return 0
    except PyMongoError:
        return 0


def EndSendmail(db, receive_address, pid, contact, session=None):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice regarding your application to project <strong>{pid}</strong>!</p>
    <p>Unfortunately, we regret to inform you that due to intense competition, your application for the project:<strong>{pid}</strong> was not successful!</p>
    <p>You can apply another project! Good luck!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Notification of Project Application",
        "sender": "CISAP ROBOT",
        "message": body,
    }

    try:
        receive_result = db["mailbox"].update_one(
            {"mail": receive_address},
            {"$push": {"receive_messages": receive_message}},
            session=session,
        )
        if receive_result.modified_count > 0:
            return 1
        else:
            return 0
    except PyMongoError:
        return 0
