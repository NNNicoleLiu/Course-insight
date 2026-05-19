from flask import request, jsonify
from flask_mail import Message
from auth import auth_ns, rolechange_model
from datetime import datetime, timedelta
from database import db
from mail import mail
from flask_jwt_extended import JWTManager, jwt_required, get_jwt_identity
from flask_restx import Resource


@auth_ns.route("/rolechange")
class rolechange(Resource):
    @jwt_required()
    @auth_ns.doc(security="Bearer Auth")
    @auth_ns.expect(rolechange_model)
    def post(self):
        current_user = get_jwt_identity()
        username = current_user["username"]
        email = current_user["mail"]
        role = current_user["role"]

        if role != "student":
            return {"message": "You are already an academic user!"}, 400

        application = db["RoleChangeApplication"]
        data = request.get_json()
        reason = data["reason"]
        applyTime = datetime.now().strftime("%Y-%m-%d %H:%M")

        if application.find_one({"email": email}):
            application.update_one(
                {"email": email}, {"$set": {"reason": reason, "apply time": applyTime}}
            )
            return {
                "message": "You already applied once! Your application was updated! Please wait for approval!"
            }, 201

        # SendMail(mail, reason, username, email)
        application.insert_one(
            {
                "name": username,
                "email": email,
                "reason": reason,
                "status": "under review",
                "apply time": applyTime,
            }
        )

        return {
            "message": "Application was sent to admin successfully! Please wait for approval!"
        }, 201


# def SendMail(mail,reason,name,email):
#     msg = Message('A new application', sender = ('CISA Platform', 'G506404@163.com') , recipients = ['1229200091@qq.com'] )
#     msg.body = f'''
#         Hello,there is a new application by user:{name} email:{email}:
#         Details: {reason} !
#     '''
#     success = mail.send(msg)

#     if success:
#         return True
#     else:
#         return False
