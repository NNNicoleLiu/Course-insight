from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource, fields
from flask_jwt_extended import jwt_required, get_jwt_identity
from datetime import datetime
from database import db

# Delete a Job
# Admin and Academic ONLY
@job_ns.route("/delete")
class DeleteJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def delete(self):
        current_user = get_jwt_identity()
        if current_user["role"] == "student":
            return {"message": "Unauthorized. Student user cannot delete job."}, 401

        collection = db["Jobs"]
        collection_users = db["UserProfile"]

        user_mail = current_user.get("mail")
        data = request.get_json()
        job_id = data.get("job_id")
        if not job_id:
            return {"message": "Job_id is required."}, 400
        document = collection.find_one({"job_id": job_id})

        if user_mail != document.get("created_by") and current_user["role"] != "admin":
            return {
                "message": "Unauthorized. Only the creater or admin user can delete this job."
            }, 401

        result = collection.delete_one({"job_id": job_id})

        if result.deleted_count == 0:
            return {"message": "No job found."}, 404

        collection_users.update_one(
            {"mail": user_mail}, {"$pull": {"saved_job": job_id}}
        )
        return {"message": "Job deleted successfully."}, 200
