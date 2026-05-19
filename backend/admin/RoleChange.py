from flask import request, jsonify
from admin import admin_ns, role_model
from flask_restx import Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db


@admin_ns.route("/rolechanged")
class roleChange(Resource):
    @jwt_required()
    @admin_ns.expect(role_model)
    @admin_ns.doc(security="Bearer Auth")
    def post(self):
        collection = db["RoleChangeApplication"]
        user = db["UserInfo"]

        current_user = get_jwt_identity()
        if not current_user:
            return {"message": "please regist first"}, 401
        if current_user["role"] != "admin":
            return {
                "message": "Unauthorized. Only admin users can reach this function."
            }, 403

        document = request.get_json()

        if not collection.find_one({"email": document["applicator"]}):
            return {"list": "Expired"}, 400
        if document["reply"] == "APPROVED":
            collection.delete_one({"email": document["applicator"]})
            # collection.update_one({'email': document['applicator']}, {'$set': {'status': f"Approved"}})
            user.update_one(
                {"mail": document["applicator"]}, {"$set": {"role": "academic"}}
            )
            b = db["UserProfile"].update_one(
                {"mail": document["applicator"]}, {"$set": {"role": "academic"}}
            )
            a = ssendmail(document["applicator"])
            if b.modified_count > 0 and a == 1:
                return {"list": "Role change success"}, 200
            else:
                return {"list": "fail"}, 400
        else:
            b = collection.delete_one({"email": document["applicator"]})

            a = rsendmail(document["applicator"], document["message"])
            if a == 1:
                return {"list": "Apply not success"}, 200
            else:
                return {"list": "fail"}, 400


def rsendmail(receive_address, message):
    body = body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is the result of your role change application.</p>
    <p>Unfortunately, your application was rejected!</p>
    <p>The reject reason is:</p>
    <blockquote>{message}</blockquote>
    <p>If you still want to be an academic user, please apply again!!</p>
    <p><strong>!!!Do not reply to this email!!!</strong></p>
</body>
</html>
"""
    receive_message = {
        "title": "Rolechange Result",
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


def ssendmail(receive_address):
    body = f"""
<!DOCTYPE html>
<html>
<body style="text-align: left;">
    <p>Dear user: {receive_address},</p>
    <p>This is the result of your role change application.</p>
    <p>Congratulation, your application was approved!</p>
    <p>Now you are an academic user!</p>
    <p>You can create new projects now!</p>
    <p><strong>!!!Do not reply this email!!!</strong></p>
</body>
</html>
    """
    receive_message = {
        "title": "Rolechange Result",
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
