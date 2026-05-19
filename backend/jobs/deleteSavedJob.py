from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from bson import ObjectId

# Delete a saved job
@job_ns.route("/save/delete")
class DeleteSavedJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def delete(self):
        collection = db["UserProfile"]

        user_info = get_jwt_identity()
        user_mail = user_info.get("mail")

        data = request.get_json()
        job_id = data.get("job_id")
        if not job_id:
            return {"message": "job_id is required."}, 400

        result = collection.update_one(
            {"mail": user_mail}, {"$pull": {"saved_job": job_id}}
        )
        if result.modified_count == 0:
            return {"message": "Job_id not exist in saved list."}, 404

        return {"message": "Job is removed from saved list"}, 200
