from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from projects import project_ns, apply_model, search_model
from datetime import datetime


@project_ns.route("/apply")
class applyProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def post(self):
        """
        apply a new project
        """
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]

        pid = request.args.get("pid", "")
        applyList = db["projectApply"].find_one({"pid": pid})
        pro = db["Projects"].find_one({"pid": pid})
        projects = db["cache"].find_one({"user": user_mail})["project"]
        score = 0
        for project in projects:
            if project.get("pid") == pid:
                score = project["score"]
        if not applyList:
            return {"message": "This project id is invalid!"}, 400
        if int(applyList["current"]) >= int(applyList["limit"]):
            return {"message": "This project is already full!"}, 400
        current_time = datetime.now()
        deadline = pro["deadline"]
        if current_time >= deadline:
            return {"message": "This project is already close!"}, 400
        if applyList["team_formation"] != "individual":
            return {
                "message": "If you want to apply this project you should create or join a group!"
            }, 400
        if user_mail in applyList["member"]:
            return {"message": "You are already in this project!"}, 400
        if applyList.get("applylist", []):
            if user_mail in [i.get("user") for i in applyList["applylist"]]:
                return {"message": "You already apply for this project!"}, 400
        db["projectApply"].update_one(
            {"pid": pid}, {"$push": {"applylist": {"user": user_mail, "score": score}}}
        )
        return {
            "message": "Apply success! If the application was approved you will receive a mail!"
        }, 200


@project_ns.route("/withdraw")
class withdrawProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def post(self):
        """
        withdraw a project
        """
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        pid = request.args.get("pid", "")
        applyList = db["projectApply"].find_one({"pid": pid})
        if not applyList:
            return {"message": "This project id is invalid!"}, 400
        if applyList["team_formation"] != "individual":
            return {"message": "This a group project!"}, 400
        if user_mail in applyList["member"]:
            db["projectApply"].update_one({"pid": pid}, {"$inc": {"current": -1}})
            db["projectApply"].update_one(
                {"pid": pid}, {"$pull": {"member": user_mail}}
            )
            db["UserProfile"].update_one(
                {"mail": user_mail}, {"$pull": {"projects": pid}}
            )
            db["Projects"].update_one({"pid": pid}, {"$inc": {"current": -1}})
            db["Projects"].update_one({"pid": pid}, {"$pull": {"member": user_mail}})
            return {"message": "Withdraw success! "}, 200
        if applyList.get("applylist", []):
            if user_mail not in [i.get("user") for i in applyList["applylist"]]:
                return {"message": "You are not in this project!"}, 400
        db["projectApply"].update_one(
            {"pid": pid}, {"$pull": {"applylist": {"user": user_mail}}}
        )
        return {"message": "Withdraw success! "}, 200


@project_ns.route("/leave")
class exitProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def post(self):
        """
        exit a project
        """
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        pid = request.args.get("pid", "")
        applyList = db["projectApply"].find_one({"pid": pid})
        if not applyList:
            return {"message": "This project id is invalid!"}, 400
        if applyList["team_formation"] != "individual":
            return {"message": "This a group project!"}, 400
        if user_mail not in applyList["member"]:
            return {"message": "You are not in this project!"}, 400
        db["projectApply"].update_one({"pid": pid}, {"$pull": {"member": user_mail}})
        db["projectApply"].update_one({"pid": pid}, {"$inc": {"current": -1}})
        db["Projects"].update_one({"pid": pid}, {"$inc": {"current": -1}})
        db["UserProfile"].update_one({"mail": user_mail}, {"$pull": {"projects": pid}})

        return {"message": "Leave success! "}, 200


@project_ns.route("/get")
class GetAllProject(Resource):
    @jwt_required()
    @project_ns.doc(
        security="Bearer Auth",
        params={
            "page": "Page number",
            "per_page": "Items per page",
            "bytime": "sort by time",
            "bytitle": "sort by title",
        },
    )
    def get(self):
        """
        see all the project
        """
        current_user = get_jwt_identity()["mail"]
        length = db["courses"].count_documents({})
        page = int(request.args.get("page", 1))
        per_page = int(request.args.get("per_page", length))
        bytime = int(request.args.get("bytime", 1))
        bytitle = int(request.args.get("bytitle", 1))
        length = db["Projects"].count_documents({})
        if page == 1 and per_page > length:
            per_page = length
        if page * per_page > length:
            return {"message": "out of range"}, 200
        skip_count = (page - 1) * per_page
        if bytitle == -1:
            projects = (
                db["Projects"]
                .find()
                .sort("title", bytitle)
                .skip(skip_count)
                .limit(per_page)
            )
        elif bytime == -1:
            projects = (
                db["Projects"]
                .find()
                .sort("_id", bytime)
                .skip(skip_count)
                .limit(per_page)
            )
        else:
            projects = (
                db["Projects"]
                .find()
                .sort([("_id", bytime), ("title", bytitle)])
                .skip(skip_count)
                .limit(per_page)
            )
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
                "max": project["max"],
                "min": project["min"],
                "Required Knowledge and skills": project.get(
                    "Required Knowledge and skills", ""
                ),
                "relevant_courses": project["relevant_courses"],
                "deadline": str(project["deadline"]),
            }
            returnList.append(re)

        return {"Projects": returnList}, 200


@project_ns.route("/getby")
class GetAProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"pid": "project id"})
    def get(self):
        """
        see a project by id
        """
        current_user = get_jwt_identity()["mail"]
        pid = request.args.get("pid", "")
        project = db["Projects"].find_one({"pid": pid})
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
            "max": project["max"],
            "min": project["min"],
            "Required Knowledge and skills": project.get(
                "Required Knowledge and skills", ""
            ),
            "relevant_courses": project["relevant_courses"],
            "deadline": str(project["deadline"]),
        }

        return {"Projects": re}, 200


@project_ns.route("/myproject")
class UserGetProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    def get(self):
        """
        user see the project they have
        """
        current_user = get_jwt_identity()["mail"]

        projectids = db["UserProfile"].find_one({"mail": current_user})["projects"]
        projects = []
        mygroups = db["UserProfile"].find_one({"mail": current_user})["group"]
        for projectid in projectids:
            projects.append(db["Projects"].find_one({"pid": projectid}))
        bytime = int(request.args.get("bytime", 1))
        if bytime == -1:
            projects.reverse()
        returnList = []
        for project in projects:
            your_group = ""
            if project["team_formation"] == "group":
                grouplist = project["member"]
                for group in grouplist:
                    if group in mygroups:
                        your_group = group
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
                "max": project["max"],
                "min": project["min"],
                "your_group": your_group,
                "Required Knowledge and skills": project.get(
                    "Required Knowledge and skills", ""
                ),
                "relevant_courses": project["relevant_courses"],
                "deadline": str(project["deadline"]),
            }
            returnList.append(re)

        return {"Your projects information": returnList}, 200


@project_ns.route("/myappliedproject")
class UserGetAppliedProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    def get(self):
        """
        user see the project they have apply
        """
        current_user = get_jwt_identity()["mail"]
        projectids = db["projectApply"].find(
            {"applylist": {"$elemMatch": {"user": current_user}}}
        )
        projects = []
        for projectid in projectids:
            projects.append(db["Projects"].find_one({"pid": projectid["pid"]}))
        bytime = int(request.args.get("bytime", 1))
        if bytime == -1:
            projects.reverse()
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
                "max": project["max"],
                "min": project["min"],
                "Required Knowledge and skills": project.get(
                    "Required Knowledge and skills", ""
                ),
                "relevant_courses": project["relevant_courses"],
                "deadline": str(project["deadline"]),
            }
            returnList.append(re)
        myprofile = db["UserProfile"].find_one({"mail": current_user})
        if myprofile["group"]:
            mygroup = db["group"].find_one({"gid": (myprofile.get("group", []))[0]})
            project_id = mygroup["target_project"]
            project = db["Projects"].find_one({"pid": project_id})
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
                "max": project["max"],
                "min": project["min"],
                "Required Knowledge and skills": project.get(
                    "Required Knowledge and skills", ""
                ),
                "relevant_courses": project["relevant_courses"],
                "deadline": str(project["deadline"]),
            }
            if mygroup["current"] >= project["min"] and mygroup["status"] != "Approved":
                returnList.append(re)
        return {"Your projects information": returnList}, 200


@project_ns.route("/search")
class searchProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth", params={"bytime": "sort by time"})
    @project_ns.expect(search_model)
    def get(self):
        """
        search project by title , background, knowledge,pid,team formation
        """
        current_user = get_jwt_identity()["mail"]
        data = request.get_json()
        keyword = data["keyword"]
        query = {
            "$or": [
                {"title": {"$regex": keyword, "$options": "i"}},
                {"background": {"$regex": keyword, "$options": "i"}},
                {"required_knowledge": {"$in": [keyword]}},
                {"pid": {"$regex": keyword, "$options": "i"}},
                {"team_formation": {"$regex": keyword, "$options": "i"}},
            ]
        }
        projects = db["Projects"].find(query)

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
                "max": project["max"],
                "min": project["min"],
                "Required Knowledge and skills": project.get(
                    "Required Knowledge and skills", ""
                ),
                "relevant_courses": project["relevant_courses"],
                "deadline": str(project["deadline"]),
            }
            returnList.append(re)
        bytime = int(request.args.get("bytime", 1))
        if bytime == -1:
            returnList.reverse()
        return {"Projects": returnList}, 200


@project_ns.route("/like")
class likeProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(apply_model)
    def post(self):
        """
        like a project
        """
        data = request.get_json()
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        pid = data["pid"]
        projects = db["Projects"].find_one({"pid": pid})
        if user_mail in projects["like_by"]:
            return {"message": "You already like this project!"}, 400
        db["Projects"].update_one({"pid": pid}, {"$push": {"like_by": user_mail}})
        db["Projects"].update_one({"pid": pid}, {"$inc": {"like": 1}})
        db["UserProfile"].update_one({"mail": user_mail}, {"$push": {"like": pid}})
        return {"message": "Like success!!"}, 200


@project_ns.route("/likecancel")
class cancelLikeProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    @project_ns.expect(apply_model)
    def post(self):
        """
        Cancel like a project
        """
        data = request.get_json()
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        pid = data["pid"]
        projects = db["Projects"].find_one({"pid": pid})
        if user_mail not in projects["like_by"]:
            return {"message": "You did not like this project!"}, 400
        db["Projects"].update_one({"pid": pid}, {"$pull": {"like_by": user_mail}})
        db["Projects"].update_one({"pid": pid}, {"$inc": {"like": -1}})
        db["UserProfile"].update_one({"mail": user_mail}, {"$pull": {"like": pid}})
        return {"message": "Cancelled like success!!"}, 200


@project_ns.route("/likelist")
class LikeListProject(Resource):
    @jwt_required()
    @project_ns.doc(security="Bearer Auth")
    def get(self):
        """
        get like list of project
        """
        current_user = get_jwt_identity()
        user_mail = current_user["mail"]
        projects = db["Projects"].find({"like_by": user_mail})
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
                "deadline": str(project["deadline"]),
            }
            returnList.append(re)
        return {"list": returnList}, 200


def sendmail(receive_address, pid, student):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>There is a new project application from student <strong>{student}</strong> to join group: <strong>{pid}</strong>!</p>
    <p>Please check your application list!</p>
    <p>You can access it by clicking this: <a href="http://localhost:3000/projects/{pid}">{pid}</a></p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "New Project Application",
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
