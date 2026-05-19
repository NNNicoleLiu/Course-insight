from flask import request, jsonify, session
from flask_jwt_extended import jwt_required, get_jwt_identity
from flask_restx import Resource
from database import db
from mailbox import mailbox_ns, mail_model
import re


@mailbox_ns.route("/send")
class sendmail(Resource):
    @jwt_required()
    @mailbox_ns.doc(security="Bearer Auth")
    @mailbox_ns.expect(mail_model)
    def post(self):
        current_user = get_jwt_identity()
        send_address = current_user["mail"]
        data = request.get_json()
        receive_address = data["address"]
        message = data["message"]
        title = data["title"]
        result = sendmail(title, send_address, receive_address, message)
        if result == 1:
            return {
                "message": f"Message was sent to {receive_address} successful!"
            }, 200
        else:
            return {"message": f"Message was sent to {receive_address} fail!!!"}, 400


@mailbox_ns.route("/check")
class checkmail(Resource):
    @jwt_required()
    @mailbox_ns.doc(security="Bearer Auth")
    def get(self):
        current_user = get_jwt_identity()
        # username = current_user["username"]
        mail = current_user["mail"]
        result = db["mailbox"].find_one({"mail": mail})
        if result:
            return {
                "receive": result["receive_messages"],
                "send": result["send_messages"],
            }, 200
        else:
            return {"message": "fail!!!"}, 400


def sendmail(title, send_address, receive_address, message):
    html_message = f"""
    <!DOCTYPE html>
    <html>
    <body style="text-align: left;">
        <p><strong>{title}</strong></p>
        <p>{message}</p>
    </body>
    </html>
    """
    send_message = {
        "title": title,
        "receiver": receive_address,
        "message": html_message,
    }
    receive_message = {"title": title, "sender": send_address, "message": html_message}
    receive_result2 = db["mailbox"].update_one(
        {"mail": receive_address}, {"$push": {"receive_messages": receive_message}}
    )
    if receive_result2.modified_count > 0:
        receive_result1 = db["mailbox"].update_one(
            {"mail": send_address}, {"$push": {"send_messages": send_message}}
        )
        if receive_result1.modified_count > 0:
            return 1
        else:
            return 0
    else:
        return 0
