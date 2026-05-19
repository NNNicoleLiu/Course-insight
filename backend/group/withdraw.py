from flask import request
from group import group_ns, search_model, leader_model, invite_model
from database import db
from flask_restx import Resource
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity


@group_ns.route("/withdraw")
class withdrawGroup(Resource):
    @jwt_required()
    @group_ns.doc(security="Bearer Auth", params={"gid": "group id"})
    def post(self):
        """
        withdraw the applying status
        """
        data = request.get_json()
        current_user = get_jwt_identity()["mail"]
        gid = request.args.get("gid")
        group = db["group"].find_one({"gid": gid})
        if not group:
            return {"message": "Fail! No such a group!"}, 400
        if group["leader"] != current_user:
            return {"message": "You are not the leader of this group!"}, 400
        if group["status"] != "applying":
            return {"message": "This group is not in apply list"}, 400
        if group["status"] == "approved":
            return {"message": "This group is already in the project!"}, 400
        db["group"].update_one({"gid": gid}, {"$set": {"status": "waiting"}})
        return {"message": f"Successfully!"}, 201
