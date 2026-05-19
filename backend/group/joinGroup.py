from flask import request
from group import group_ns, search_model, leader_model, invite_model
from database import db
from flask_restx import Resource
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity
from datetime import datetime


@group_ns.route("/join")
class joinGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(search_model)
    def post(self):
        """
        join a new group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]

        if db["UserProfile"].find_one({"mail": current_user})["group"] != []:
            return {"message": "You can just apply one group project!"}, 400
        if not db["group"].find_one({"gid": data["gid"]}):
            return {"message": "Invalid  gid!"}, 400
        if current_user in db["group"].find_one({"gid": data["gid"]})["members"]:
            return {"message": "You are already in this group!"}, 400
        group = db["group"].find_one({"gid": data["gid"]})
        if group["status"] != "waiting":
            return {
                "message": "This group is already in apply list or in a project!"
            }, 400
        max = group["max"]
        current = group["current"]
        deadline = group["deadline"]
        current_time = datetime.now()
        if current_time > deadline:
            return {"message": "The project is already close!"}, 400
        if current == max:
            return {"message": "This group is already full!"}, 400
        name = group["name"]
        db["group"].update_one(
            {"gid": data["gid"]}, {"$push": {"members": current_user}}
        )
        db["group"].update_one({"gid": data["gid"]}, {"$inc": {"current": 1}})
        db["UserProfile"].update_one(
            {"mail": current_user}, {"$push": {"group": data["gid"]}}
        )
        user = db["UserProfile"].find_one({"mail": current_user})
        keywords = user["keywords"]
        skill_summary = [i.lower() for i in user["skill_summary"]]
        db["group"].update_one(
            {"gid": data["gid"]},
            {"$addToSet": {"skill_summary": {"$each": skill_summary}}},
        )
        db["group"].update_one(
            {"gid": data["gid"]},
            {
                "$push": {
                    "keywords": {"$each": keywords},
                    "skill_count": {"$each": skill_summary},
                }
            },
        )
        db["group"].update_one(
            {"gid": data["gid"]}, {"$pull": {"skill_gap": {"$in": skill_summary}}}
        )
        return {"message": f"Successfully join group: {name}!"}, 201


@group_ns.route("/quit")
class quitGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(search_model)
    def post(self):
        """
        quit a  group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        group = db["group"].find_one({"gid": data["gid"]})
        if not group:
            return {"message": "Fail! No such a group!"}, 400

        if current_user not in db["group"].find_one({"gid": data["gid"]})["members"]:
            return {"message": "You are not in this group!"}, 400
        if group["leader"] == current_user:
            return {
                "message": "You are the leader of this group! If you quit this group will be disband! Do you sure you want to continue?"
            }, 401
        name = group["name"]
        if group["status"] != "waiting":
            return {
                "message": "This group is already in apply list or in a project!"
            }, 400
        db["group"].update_one(
            {"gid": data["gid"]}, {"$pull": {"members": current_user}}
        )
        db["group"].update_one({"gid": data["gid"]}, {"$inc": {"current": -1}})
        user = db["UserProfile"].find_one({"mail": current_user})
        db["UserProfile"].update_one(
            {"mail": current_user}, {"$pull": {"group": data["gid"]}}
        )
        keywords = user["keywords"]
        skill_summary = user["skill_summary"]
        db["group"].update_one(
            {"gid": data["gid"]},
            {
                "$pull": {
                    "keywords": {"$in": keywords},
                    "skill_count": {"$in": skill_summary},
                }
            },
        )

        document = db["group"].find_one({"gid": data["gid"]})
        new_summary = document["skill_count"]
        db["group"].update_one(
            {"gid": data["gid"]}, {"$set": {"skill_summary": new_summary}}
        )
        skill_gap = [
            skill
            for skill in new_summary
            if skill not in document["project_required_knowledge"]
        ]
        db["group"].update_one({"gid": data["gid"]}, {"$set": {"skill_gap": skill_gap}})

        return {"message": f"Successfully quit group {name}!"}, 201


@group_ns.route("/disband")
class disbandGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(search_model)
    def post(self):
        """
        disband a  group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        group = db["group"].find_one({"gid": data["gid"]})
        if not group:
            return {"message": "Fail! No such a group!"}, 400

        if current_user not in group["members"]:
            return {"message": "You are not in this group!"}, 400
        if group["status"] != "waiting":
            return {"message": "This group is already in a project!"}, 400
        if group["leader"] != current_user:
            return {"message": "You have not right to disband this group!"}, 400
        name = group["name"]
        members = db["group"].find_one({"gid": data["gid"]})["members"]
        pid = group["target_project"]

        for member in members:
            db["UserProfile"].update_one(
                {"mail": member}, {"$pull": {"group": data["gid"]}}
            )
            qsendmail(member, name)
        db["applyList"].update_one({"pid": pid}, {"$pull": {"group": data["gid"]}})
        db["group"].delete_one({"gid": data["gid"]})
        return {"message": f"Successfully disband group {name}!"}, 201


@group_ns.route("/changeleader")
class leaderGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth")
    @group_ns.expect(leader_model)
    def post(self):
        """
        change the leader of a  group
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        group = db["group"].find_one({"gid": data["gid"]})

        if group:
            if not db["group"].find_one({"members": {"$in": [current_user]}}):
                return {"message": "You are not in this group!"}, 400
            if group["leader"] == current_user:
                name = group["name"]
                if current_user == data["new"]:
                    {"message": "You are already the leader of this group!"}, 400
                members = group["members"]
                if data["new"] not in members:
                    return {
                        "message": "A leader must be one of your group member!"
                    }, 400
                db["group"].update_one(
                    {"gid": data["gid"]}, {"$set": {"leader": data["new"]}}
                )
                for member in members:
                    csendmail(member, name)

                return {"message": f"Successfully change group:{name}'s leader!"}, 201
            else:
                return {
                    "message": "You have not right to change the leader of this group!"
                }, 400
        else:
            return {"message": "Fail! No such a group!"}, 400


def qsendmail(receive_address, name):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is a notice of a group you attended.</p>
    <p>Group: <strong>{name}</strong> has been disbanded!</p>
    <p><strong>!!!Do not reply this email!!!</strong></p>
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


def jsendmail(receive_address, name, member):
    body = f"""
    <!DOCTYPE html>
    <html>
    <body style="text-align: left;">
        <p>Dear user: {receive_address},</p>
        <p>This is a notice of a group you attended.</p>
        <p>A new member <strong>{member}</strong> has joined group: <strong>{name}</strong>! Say hello to your new member!</p>
        <p><strong>!!!Do not reply this email!!!</strong></p>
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


def csendmail(receive_address, name, member):
    body = f"""
    <!DOCTYPE html>
    <html>
    <body style="text-align: left;">
        <p>Dear user: {receive_address},</p>
        <p>This is a notice of a group you attended.</p>
        <p>The leader of your group: <strong>{name}</strong> was changed to <strong>{member}</strong>!</p>
        <p><strong>!!!Do not reply this email!!!</strong></p>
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


# def invited_sendmail(receive_address,name,id,description,projectid):
#     body = f'''
#         Dear user:{receive_address}
#         This is a notice that you are invited to join group:{name}!
#         The group's description is: {description}
#         If you have interested, you can search project:{projectid},groupid:{id} to join this group!


#         !!!Do not reply this email!!!
#     '''
#     receive_message={'title':'Notification of group','sender':"CISAP ROBOT",'message':body}
#     receive_result=db['mailbox'].update_one({'mail':receive_address},{"$push":{"receive_messages":receive_message}})
#     if  receive_result.modified_count>0:
#         return 1
#     else:
#         return 0
