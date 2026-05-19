from flask import request, jsonify
from jobs import job_ns
from flask_restx import Namespace, Resource
from flask_jwt_extended import jwt_required, get_jwt_identity
from database import db
from bson import ObjectId


@job_ns.route("/save")
class SaveJob(Resource):
    @jwt_required()
    @job_ns.doc(security="Bearer Auth")
    def post(self):
        collection_jobs = db["Jobs"]
        collection_users = db["UserProfile"]
        data = request.get_json()

        job_id = data.get("job_id")
        user_info = get_jwt_identity()
        user_mail = user_info.get("mail")

        if not job_id:
            return {"message": "Job ID is required"}, 400

        if not collection_jobs.find_one({"job_id": job_id}):
            return {"message": "Job not found"}, 404

        user = collection_users.find_one({"mail": user_mail, "saved_job": job_id})
        if user:
            return {"message": "Job is already saved"}, 403

        result = collection_users.update_one(
            {"mail": user_mail}, {"$addToSet": {"saved_job": job_id}}
        )

        return {"message": "Job saved successfully."}, 200
